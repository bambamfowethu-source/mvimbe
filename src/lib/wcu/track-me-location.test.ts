import { describe, expect, it } from "vitest";
import {
  TRACK_ME_LOCATION_KEY,
  gpsAccuracyStatus,
  loadTrackMeLocation,
  saveTrackMeLocation,
  type TrackMeLocationSnapshot,
} from "./track-me-location";

describe("Track Me location rules", () => {
  it("labels 50 m as high accuracy and readings up to 150 m as weak but usable", () => {
    expect(gpsAccuracyStatus(50).level).toBe("high");
    expect(gpsAccuracyStatus(51).level).toBe("weak");
    expect(gpsAccuracyStatus(85).label).toContain("±85 m");
    expect(gpsAccuracyStatus(150).level).toBe("weak");
    expect(gpsAccuracyStatus(151).level).toBe("very-weak");
  });

  it("persists the latest complete fix under its own key without changing Clock In history", () => {
    const values = new Map<string, string>([["wcu-clockins-v1", "clock-in-history"]]);
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };
    const snapshot: TrackMeLocationSnapshot = {
      lat: -26.2041,
      lng: 28.0473,
      accuracy: 42,
      speed: 1.4,
      heading: 186,
      recordedAt: "2026-11-22T11:47:00.000Z",
    };

    saveTrackMeLocation(storage, snapshot);

    expect(loadTrackMeLocation(storage)).toEqual(snapshot);
    expect(values.get("wcu-clockins-v1")).toBe("clock-in-history");
    expect(values.has(TRACK_ME_LOCATION_KEY)).toBe(true);
  });
});