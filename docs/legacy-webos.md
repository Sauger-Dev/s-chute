# Legacy build: webOS 4.x (LG 2018 and 2019)

The normal build targets webOS 6 and newer (Chromium 79). webOS 4.x runs Chromium 53, where it
stops at the start screen. This build is the same app for that engine.

```bash
npm ci
npm run build:legacy
npm run package:legacy   # writes out-legacy/*.ipk
ares-install --device <name> out-legacy/*.ipk
```

It has the same app id as the normal build, so it replaces one on the same TV.

## What differs

Everything lives in `src/legacy/`, loaded only by this build:

- `polyfills.ts`, `dom.ts`, `intl.ts`: the APIs Chromium 53 lacks.
- `legacy.css`: flexbox stand-ins for CSS Grid, `min()`/`max()` and `display: contents`.

A change upstream that adds a Grid rule, a `min()`/`max()` or a newer browser API needs its
stand-in there. No check finds these yet: try the screen on the TV or in Electron 1.4.16, which
ships Chromium 53.

## Tested

Reported working on an LG TV with webOS 4.10.0 (2026-12-31). Also checked in Electron 1.4.16 at
1920x1080 against the project's fake Silo server. `legacy.css` assumes that window size and was
checked at the default text size only.
