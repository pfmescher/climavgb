# Development

## Install & build

```bash
npm install
npm run build      # tsc (main/preload/shared) + vite build (renderer)
npm start           # build, then electron .
```

Individual build steps: `npm run build:main` (tsc only) or `npm run build:renderer`
(vite only) if you only touched one side.

## Polling interval override

The scheduler defaults to 15 minutes. For testing without waiting:

```bash
CLIMAVGB_POLL_INTERVAL_MS=10000 npm start
```

Watch the console for `[climavgb] next poll scheduled for ...` log lines, and confirm
`history.csv` (in the app's `userData` directory — see `docs/data-format.md`) grows
roughly on that cadence.

## Testing the scraper offline

See `docs/scraping.md` — run the compiled parser against the saved fixture
(`src/main/adapters/http/__fixtures__/mb3-sample.html`) instead of hitting the live site
repeatedly.

## Known build quirk: `dist/` layout

`tsconfig.main.json` uses `rootDir: "src"` so that `src/shared/` (used by both processes)
compiles under the same tree as `src/main/` and `src/preload/`. This means output paths
mirror the source layout one level deep: `src/main/main.ts` → `dist/main/main.js`,
`src/preload/preload.ts` → `dist/preload/preload.js`, `src/shared/*.ts` →
`dist/shared/*.js`. The renderer is bundled separately by Vite straight from source (no
separate tsc pass), so there's no output collision between the two builds despite both
importing from `src/shared/`.

## Vite `base: './'`

`vite.config.ts` sets `base: './'`. This is required because Electron loads the renderer
over the `file://` protocol — Vite's default absolute asset paths (`/assets/...`) don't
resolve under `file://`; relative paths do.

## Security notes

`BrowserWindow` is created with `contextIsolation: true` and `nodeIntegration: false`
(the original pre-TypeScript version set neither). All renderer↔main communication goes
through the typed `ClimavgbApi` bridge in `src/preload/preload.ts` — the renderer never
has direct Node/Electron API access.
