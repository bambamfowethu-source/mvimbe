import { Activity, MapPin, Monitor, Signal } from "lucide-react";
import { gpsAccuracyStatus } from "@/lib/wcu/track-me-location";
import type { LiveLocationFix, LocationWatchStatus, WakeLockStatus } from "@/hooks/use-live-geolocation";

export function LocationDiagnostics({
  active,
  status,
  fix,
  error,
  wakeLock,
  className = "",
}: {
  active: boolean;
  status: LocationWatchStatus;
  fix: LiveLocationFix | null;
  error: string | null;
  wakeLock: WakeLockStatus;
  className?: string;
}) {
  const accuracy = gpsAccuracyStatus(fix?.accuracy);
  const accuracyTone = accuracy.level === "high"
    ? "text-safe"
    : accuracy.level === "weak" || accuracy.level === "very-weak"
      ? "text-warn"
      : "text-muted-foreground";
  const activityLabel = status === "active"
    ? "Receiving live GPS"
    : status === "acquiring"
      ? "Waiting for GPS"
      : status === "error"
        ? "GPS needs attention"
        : "Tracking stopped";
  const wakeLabel = wakeLock === "active"
    ? "Screen awake"
    : wakeLock === "unsupported"
      ? "Screen lock unavailable"
      : wakeLock === "unavailable"
        ? "Could not keep screen awake"
        : wakeLock === "not-requested"
          ? "Screen lock not requested"
          : active
            ? "Requesting screen lock"
            : "Screen lock off";

  return (
    <section className={`rounded-lg border border-border bg-surface/70 p-3 text-xs ${className}`} aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`flex items-center gap-1.5 font-semibold ${status === "error" ? "text-alert" : active ? "text-safe" : "text-muted-foreground"}`}>
          <Activity className="h-3.5 w-3.5" /> {activityLabel}
        </p>
        <p className="flex items-center gap-1.5 text-muted-foreground">
          <Monitor className="h-3.5 w-3.5" /> {wakeLabel}
        </p>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
        <p className="min-w-0"><span className="text-muted-foreground">Latitude</span><br /><span className="break-all font-mono">{fix ? fix.latitude.toFixed(6) : "—"}</span></p>
        <p className="min-w-0"><span className="text-muted-foreground">Longitude</span><br /><span className="break-all font-mono">{fix ? fix.longitude.toFixed(6) : "—"}</span></p>
        <p className={`flex min-w-0 items-start gap-1 ${accuracyTone}`}><Signal className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>{accuracy.label}</span></p>
        <p className="min-w-0 text-muted-foreground"><MapPin className="mr-1 inline h-3.5 w-3.5" />Updated<br /><span className="font-mono">{fix ? new Date(fix.recordedAt).toLocaleTimeString() : "—"}</span></p>
      </div>
      {error ? <p role="alert" className="mt-2 rounded-md border border-alert/40 bg-alert/10 p-2 text-alert">{error}</p> : null}
    </section>
  );
}