# Project Structure

```
climavgb/
├── assets/
│   ├── icon.png                    # window + tray icon, also packaging source icon
│   └── icon.ico                    # Windows packaging icon
├── docs/                           # this folder
├── dist/                           # build output, gitignored
│   ├── main/                       # tsc output for src/main
│   ├── preload/                    # tsc output for src/preload
│   ├── shared/                     # tsc output for src/shared (main-side)
│   └── renderer/                   # vite output for src/renderer
├── release/                        # electron-builder packaged output, gitignored
├── src/
│   ├── shared/                     # types shared by main and renderer
│   │   ├── weather-reading.ts      # WeatherReading, WindReading
│   │   └── climavgb-api.ts         # ClimavgbApi contract + Window augmentation
│   ├── main/                       # Electron main process (hexagonal)
│   │   ├── main.ts                 # composition root: window/tray, IPC, scheduler
│   │   ├── application/
│   │   │   ├── ports/
│   │   │   │   ├── weather-source.port.ts
│   │   │   │   ├── history-repository.port.ts
│   │   │   │   └── update-notifier.port.ts
│   │   │   └── poll-weather.usecase.ts
│   │   └── adapters/
│   │       ├── http/
│   │       │   ├── davis-html-weather-source.ts   # WeatherSource impl
│   │       │   ├── parse-davis-page.ts            # cheerio scraping logic
│   │       │   └── __fixtures__/mb3-sample.html   # saved sample page for offline testing
│   │       ├── csv/
│   │       │   └── csv-history-repository.ts      # HistoryRepository impl
│   │       └── electron/
│   │           └── electron-update-notifier.ts    # UpdateNotifier impl
│   ├── preload/
│   │   └── preload.ts              # contextBridge.exposeInMainWorld('climavgb', ...)
│   └── renderer/                   # React app (atomic design)
│       ├── index.html              # Vite entry
│       ├── main.tsx                # ReactDOM root
│       ├── styles.css
│       ├── atoms/
│       │   ├── MetricValue.tsx
│       │   ├── RefreshButton.tsx
│       │   └── StatusText.tsx
│       ├── molecules/
│       │   ├── MetricCard.tsx
│       │   ├── LastUpdated.tsx
│       │   └── RefreshControl.tsx
│       ├── organisms/
│       │   ├── CurrentConditionsGrid.tsx
│       │   ├── HeaderBar.tsx
│       │   └── HistoryTable.tsx
│       ├── templates/
│       │   └── AppTemplate.tsx
│       └── pages/
│           └── AppPage.tsx
├── tsconfig.json                   # renderer (noEmit, react-jsx) — editor/type-check only, Vite bundles via esbuild
├── tsconfig.main.json              # main/preload/shared — compiled by tsc
├── vite.config.ts                  # renderer bundler config
├── package.json
└── .gitignore
```

See `docs/architecture.md` for how these pieces fit together, `docs/scraping.md` for the
parser's approach, `docs/data-format.md` for the CSV schema, and `docs/development.md`
for how to build and run.
