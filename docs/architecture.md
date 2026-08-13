# Architecture

climavgb is an Electron app with two processes:

- **Main process** (`src/main/`) — hexagonal architecture (ports & adapters).
- **Renderer process** (`src/renderer/`) — React, structured with atomic design.
- **`src/preload/`** — the only bridge between them, exposed via `contextBridge`.
- **`src/shared/`** — types and interfaces both processes agree on (`WeatherReading`, `ClimavgbApi`).

## Hexagonal backend

```
        ┌────────────────────────┐
        │   PollWeatherUseCase    │   src/main/application/poll-weather.usecase.ts
        └───────┬─────┬──────┬────┘
                │     │      │
     WeatherSource  HistoryRepository  UpdateNotifier      ← ports (interfaces)
                │     │      │
    ┌───────────┘     │      └────────────┐
    ▼                 ▼                   ▼
DavisHtmlWeatherSource  CsvHistoryRepository  ElectronUpdateNotifier   ← adapters
(scrapes the station)   (userData/history.csv) (IPC push to renderer)
```

`PollWeatherUseCase.execute()` is the one application service: fetch → persist → notify.
It depends only on the three port interfaces, so any adapter can be swapped or tested in
isolation without touching the use case.

**Deliberate simplification vs. "pure" hexagonal**: there is no separate domain-entity
layer. `WeatherReading` (in `src/shared/`) is a plain data type, used directly by both the
main process and the renderer. This app has no business rules beyond "fetch, normalize,
store" — a DTO/mapper boundary at the IPC edge would be ceremony for its size. The ports
and the use case still give the real benefit of hexagonal architecture (dependency
direction points inward, adapters are swappable), just without an empty entity layer.

`src/main/main.ts` is the composition root: it constructs the three adapters, wires them
into `PollWeatherUseCase`, registers the IPC handlers, and runs the scheduler. It also
owns the existing window/tray lifecycle (unrelated to the hexagonal core, kept in the
same file since it's Electron-framework glue, not application logic).

## Atomic design frontend

`src/renderer/` follows the standard five tiers:

- **atoms** — `MetricValue`, `RefreshButton`, `StatusText`: no knowledge of the domain.
- **molecules** — `MetricCard`, `LastUpdated`, `RefreshControl`: small compositions of atoms.
- **organisms** — `CurrentConditionsGrid`, `HeaderBar`, `HistoryTable`: full sections of the UI, aware of `WeatherReading`.
- **templates** — `AppTemplate`: pure layout, no data fetching.
- **pages** — `AppPage`: the composition root; owns state, talks to `window.climavgb` (the preload bridge), passes data down.

`RefreshControl` calls `window.climavgb.refresh()` directly and only tracks its own
busy/error UI state — it does **not** push the resulting reading anywhere. The actual
data update flows through a separate path: every successful poll (manual or scheduled)
goes through `ElectronUpdateNotifier`, which broadcasts a `weather:update` IPC event that
`AppPage`'s `onUpdate` subscription picks up. This keeps the button decoupled from where
the displayed state lives.

## Decisions log

| Decision | Choice | Why |
|---|---|---|
| Renderer stack | React + TSX + Vite | More idiomatic atomic-design component model than vanilla DOM; user confirmed this over the lighter-weight vanilla option. |
| History UI scope | In-app table (last 50 readings) | User asked for a basic table/chart in v1, not just current conditions. |
| HTML parsing | cheerio | Robust traversal of deeply nested/broken table markup; regex alone would be too brittle. |
| CSV writing | Hand-rolled, no dependency | Column set is small and fully controlled by us; a library like csv-stringify isn't warranted. |
| Scheduling | Plain `setInterval` | 15-minute polling has no need for cron-style scheduling; `CLIMAVGB_POLL_INTERVAL_MS` env override covers test needs. |
| CSV location | Electron `userData` dir, not the project tree | Must be writable in a packaged (asar) build; `getAppPath()` resolves read-only inside `app.asar`. |
| IPC security | `contextIsolation: true`, `nodeIntegration: false`, preload bridge | Real fix over the original app, which set neither. |
