# Track Me reliability pass

## What will change
- Make Track Me use a continuous GPS watcher with clear permission, timeout, and accuracy status; keep updating from weak initial readings as GPS improves.
- Keep the screen awake while tracking and restore the wake lock and watcher when the user returns to the app.
- Save location snapshots locally and, when signed in with Track Me consent, to the existing private live-location session flow. Show visible errors and keep local tracking available if cloud sync fails.
- Keep Clock In records and history untouched, then verify the Track Me flow on desktop and a mobile-sized preview.

## Technical details
- Store Track Me snapshots under a separate local-storage key; add a nullable heading field to the existing location-update records so cloud sync can retain heading when available.
- Add focused tests for GPS accuracy labeling and persistence rules.
