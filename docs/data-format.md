# Historic Data Format

Each successful poll appends one row to `history.csv` in Electron's per-user `userData`
directory (`app.getPath('userData')/data/history.csv` — e.g.
`~/.config/climavgb/data/history.csv` on Linux, `%APPDATA%/climavgb/data/history.csv` on
Windows), created on first write. This applies in both dev and packaged runs; it's never
inside the project directory, so nothing here is gitignored source-side data — the path
just isn't part of the repo at all. Header row is written once.

| Column | Type | Unit | Example | Notes |
|---|---|---|---|---|
| `scrapedAt` | ISO 8601 string | — | `2026-08-12T21:18:19.123Z` | Our own clock, when the poll ran. |
| `stationDate` | string | — | `12/08/26` | Raw, as reported by the station. Not reparsed (ambiguous format). |
| `stationTime` | string | — | `9:28p` | Raw, as reported by the station. |
| `temperatureC` | number \| empty | °C | `8.6` | |
| `humidityPct` | number \| empty | % | `58` | |
| `dewPointC` | number \| empty | °C | `0.8` | |
| `windChillC` | number \| empty | °C | `8.6` | "Sensación Térmica" / Temperatura y Viento |
| `heatIndexC` | number \| empty | °C | `8.1` | "Sensación Térmica" / Temperatura y Humedad |
| `pressureHpa` | number \| empty | hPa | `1028` | |
| `windSpeedKmh` | number \| empty | km/h | `1.6` | |
| `windDirectionLabel` | string \| empty | — | `WNW` | Compass label |
| `windDirectionDegrees` | number \| empty | ° | `302` | |
| `rainDailyMm` | number \| empty | mm | `0` | |
| `rainIntensityMmH` | number \| empty | mm/h | `0` | |
| `etDailyMm` | number \| empty | mm | `0.91` | Evapotranspiration |
| `solarRadiationWm2` | number \| empty | W/m² | `0` | |

A missing/unparseable reading is written as an empty CSV field, read back as `null`.

## Explicitly excluded from v1

The station page also reports its own daily/monthly/annual minimum/maximum for most
metrics (e.g. "Diaria Mínima/Máxima", "Mensual", "Anual" for temperature and humidity).
These are **not** captured — our CSV already builds its own time series, so the
station's aggregates would be redundant. Adding them later would mean adding columns to
`CsvHistoryRepository`'s `COLUMNS`/`toRow`/`fromRow` and extending `WeatherReading` and
the parser — a scoped, additive change if ever wanted.

## Escaping

The writer/reader (`src/main/adapters/csv/csv-history-repository.ts`) implement minimal
RFC 4180 quoting (wrap in quotes if a value contains a comma, quote, or newline; double
embedded quotes) — no library dependency, since the columns are fully under our control.
