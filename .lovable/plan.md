# Reliable live location tracking

## What will change
- Connect the shared continuous GPS watcher, screen-awake recovery, and clear diagnostics to Track Me, Map, guard duty, live sessions, vicinity alerts, and SoundAlert.
- Save Track Me snapshots under its separate local key; sync only into a private live session when the user is signed in and has accepted Track Me consent, while keeping local tracking available and surfacing failures.
- Preserve Clock In and Clock History behavior and data unchanged.
- Test GPS recovery, accuracy labels, local-storage separation, and the key screens in the preview.

## Technical details
- Keep `watchPosition` options at high accuracy, 5-second maximum age, and 15-second timeout; accept and display usable fixes through 150 m, with a weak-signal label above 50 m.
- Reuse the existing `useLiveGeolocation` and `LocationDiagnostics` foundation; check database response errors explicitly and keep location visibility inside existing consent and session access rules.
