import * as React from "react";

export type LiveLocationFix = {
  latitude: number;
  longitude: number;
  accuracy: number;
  speed: number | null;
  heading: number | null;
  recordedAt: string;
};

export type LocationWatchStatus = "stopped" | "acquiring" | "active" | "error";
export type WakeLockStatus = "inactive" | "active" | "unsupported" | "unavailable" | "not-requested";

function locationErrorMessage(error: GeolocationPositionError) {
  if (error.code === 1) {
    return "Location permission was denied. Allow Location in your browser settings, then try again.";
  }
  if (error.code === 3) {
    return "GPS timed out. Keep the screen open and move outdoors for a clearer signal.";
  }
  return "Your device couldn't determine your location. Check Location Services and try again.";
}

export function useLiveGeolocation(
  active: boolean,
  onFix?: (fix: LiveLocationFix) => void,
  options: { keepScreenAwake?: boolean } = {},
) {
  const [position, setPosition] = React.useState<LiveLocationFix | null>(null);
  const [status, setStatus] = React.useState<LocationWatchStatus>("stopped");
  const [error, setError] = React.useState<string | null>(null);
  const [wakeLockStatus, setWakeLockStatus] = React.useState<WakeLockStatus>("inactive");
  const activeRef = React.useRef(active);
  const onFixRef = React.useRef(onFix);
  const keepScreenAwakeRef = React.useRef(options.keepScreenAwake ?? true);
  const watchIdRef = React.useRef<number | null>(null);
  const wakeLockRef = React.useRef<WakeLockSentinel | null>(null);

  activeRef.current = active;
  onFixRef.current = onFix;
  keepScreenAwakeRef.current = options.keepScreenAwake ?? true;

  const clearWatcher = React.useCallback(() => {
    if (watchIdRef.current !== null && "geolocation" in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    watchIdRef.current = null;
  }, []);

  const releaseWakeLock = React.useCallback(() => {
    const lock = wakeLockRef.current;
    wakeLockRef.current = null;
    if (lock && !lock.released) void lock.release().catch(() => {});
    setWakeLockStatus("inactive");
  }, []);

  const startWatcher = React.useCallback(() => {
    if (!activeRef.current) return;
    if (!("geolocation" in navigator)) {
      setStatus("error");
      setError("This device doesn't provide Location services.");
      return;
    }

    clearWatcher();
    setStatus((current) => (current === "active" ? current : "acquiring"));
    setError(null);
    try {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (geoPosition) => {
          if (!activeRef.current) return;
          const coords = geoPosition.coords;
          const fix: LiveLocationFix = {
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracy: coords.accuracy,
            speed: coords.speed != null && Number.isFinite(coords.speed) ? coords.speed : null,
            heading: coords.heading != null && Number.isFinite(coords.heading) ? coords.heading : null,
            recordedAt: new Date(geoPosition.timestamp).toISOString(),
          };
          setPosition(fix);
          setStatus("active");
          setError(null);
          try {
            onFixRef.current?.(fix);
          } catch {
            setStatus("error");
            setError("Your location was found, but the app couldn't save the latest update.");
          }
        },
        (geoError) => {
          if (!activeRef.current) return;
          setStatus("error");
          setError(locationErrorMessage(geoError));
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
      );
    } catch {
      setStatus("error");
      setError("Location tracking couldn't start. Check your browser's location permission and try again.");
    }
  }, [clearWatcher]);

  const requestWakeLock = React.useCallback(async () => {
    if (!activeRef.current) return;
    if (!keepScreenAwakeRef.current) {
      setWakeLockStatus("not-requested");
      return;
    }
    if (!("wakeLock" in navigator) || !navigator.wakeLock) {
      setWakeLockStatus("unsupported");
      return;
    }
    if (wakeLockRef.current && !wakeLockRef.current.released) {
      setWakeLockStatus("active");
      return;
    }

    try {
      const lock = await navigator.wakeLock.request("screen");
      if (!activeRef.current || !keepScreenAwakeRef.current) {
        await lock.release();
        return;
      }
      wakeLockRef.current = lock;
      setWakeLockStatus("active");
      lock.addEventListener("release", () => {
        if (wakeLockRef.current === lock) {
          wakeLockRef.current = null;
          setWakeLockStatus("inactive");
        }
      }, { once: true });
    } catch {
      setWakeLockStatus("unavailable");
    }
  }, []);

  React.useEffect(() => {
    activeRef.current = active;
    if (!active) {
      clearWatcher();
      releaseWakeLock();
      setStatus("stopped");
      setError(null);
      return;
    }

    startWatcher();
    void requestWakeLock();
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible" || !activeRef.current) return;
      startWatcher();
      void requestWakeLock();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      activeRef.current = false;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearWatcher();
      releaseWakeLock();
    };
  }, [active, clearWatcher, releaseWakeLock, requestWakeLock, startWatcher]);

  return { position, status, error, wakeLockStatus };
}