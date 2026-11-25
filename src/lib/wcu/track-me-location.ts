export const TRACK_ME_LOCATION_KEY = "wcu-track-me-location-v1";
export const TRACK_ME_HIGH_ACCURACY_M = 50;
export const TRACK_ME_INITIAL_FIX_MAX_M = 150;

export type TrackMeLocationSnapshot = {
  lat: number;
  lng: number;
  accuracy: number;
  speed: number | null;
  heading: number | null;
  recordedAt: string;
};

export type GpsAccuracyStatus = {
  level: "waiting" | "high" | "weak" | "very-weak";
  label: string;
};

type LocationStorage = Pick<Storage, "getItem" | "setItem">;

export function gpsAccuracyStatus(accuracy: number | null | undefined): GpsAccuracyStatus {
  if (accuracy == null || !Number.isFinite(accuracy) || accuracy < 0) {
    return { level: "waiting", label: "Waiting for a GPS fix" };
  }

  const rounded = Math.round(accuracy);
  if (accuracy <= TRACK_ME_HIGH_ACCURACY_M) {
    return { level: "high", label: `High accuracy (±${rounded} m)` };
  }
  if (accuracy <= TRACK_ME_INITIAL_FIX_MAX_M) {
    return {
      level: "weak",
      label: `Weak GPS signal (±${rounded} m) — move outdoors for high accuracy`,
    };
  }
  return {
    level: "very-weak",
    label: `Very weak GPS signal (±${rounded} m) — move outdoors and keep tracking`,
  };
}

function isLocationSnapshot(value: unknown): value is TrackMeLocationSnapshot {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item["lat"] === "number" &&
    Number.isFinite(item["lat"]) &&
    typeof item["lng"] === "number" &&
    Number.isFinite(item["lng"]) &&
    typeof item["accuracy"] === "number" &&
    Number.isFinite(item["accuracy"]) &&
    (item["speed"] === null || (typeof item["speed"] === "number" && Number.isFinite(item["speed"]))) &&
    (item["heading"] === null || (typeof item["heading"] === "number" && Number.isFinite(item["heading"]))) &&
    typeof item["recordedAt"] === "string"
  );
}

export function loadTrackMeLocation(storage: LocationStorage): TrackMeLocationSnapshot | null {
  try {
    const stored = storage.getItem(TRACK_ME_LOCATION_KEY);
    if (!stored) return null;
    const parsed: unknown = JSON.parse(stored);
    return isLocationSnapshot(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveTrackMeLocation(storage: LocationStorage, snapshot: TrackMeLocationSnapshot) {
  storage.setItem(TRACK_ME_LOCATION_KEY, JSON.stringify(snapshot));
}