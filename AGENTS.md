<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep mine-safety provider actions as explicit client-side simulations until real control-room integrations are supplied, so demos never imply an external alert was delivered.
- Clock-in liveness is computed in-app from face-api landmarks (blink via eye aspect ratio, nod via nose movement); rules live in src/lib/clockin/events.ts with tests, so thresholds stay in one tested place.
- Track Me snapshots stay separate from Clock In history; cloud location writes use authenticated, consent-gated live sessions so existing location access rules remain in force.
- Live-location screens share a client-side GPS watcher and diagnostics pattern so wake-lock recovery, lifecycle cleanup, and GPS errors behave consistently.
