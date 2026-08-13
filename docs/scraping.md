# Scraping the Davis Weather Station Page

Source: `https://coopluzvgb.com.ar/davis/mb3.htm` — legacy output from "Virtual Weather
Station" software for a Davis Instruments station in Villa General Belgrano, Córdoba.

## Encoding

The page is served as **Windows-1252**, not UTF-8. Decoding it as UTF-8 corrupts every
accented Spanish character and the degree sign. `DavisHtmlWeatherSource` fetches the raw
bytes (`net.fetch(...).arrayBuffer()`) and decodes explicitly:

```ts
new TextDecoder('windows-1252').decode(buffer)
```

If this ever needs to change (e.g. a future encoding issue), the documented fallback is
adding the `iconv-lite` package — not pre-added, since `TextDecoder` has worked fine so far.

## Markup shape

No CSS classes or ids exist anywhere in the page. It's deeply nested `<table>`s with
inconsistent/broken structure (e.g. stray unclosed `<center>` tags inside table rows).
Two things make it parseable anyway:

1. **Section headers share one distinctive background color** (`bgcolor="#3399CC"`) and
   contain the section's Spanish label (TEMPERATURA, HUMEDAD, VIENTO, etc.) — this is the
   only reliable anchor in the whole document.
2. **Row labels repeat across sections** (e.g. "Actual" appears in almost every section),
   so every lookup must be scoped to one section's table via `.closest('table')` from
   that section's header before searching for a row label — searching the whole document
   would grab the wrong section's value.

`parse-davis-page.ts` implements this as:

- `findSectionTable(label)` — find the header cell with matching text, return its `.closest('table')`.
- `findSubTable(scope, subLabel)` — for the one section with two nested panels sharing
  labels (SENSACION TERMICA has a "Temperatura y Viento" panel and a "Temperatura y
  Humedad" panel, each with their own "Actual" row), scope further to the specific panel
  before reading its value.
- `valueAfterLabel(scope, label)` — within a scope, find the row-label cell, then take
  the **next non-empty `<td>` in document order** as the value. This sidesteps the broken
  tr/td sibling structure entirely (the stray `<center>` tags make naive
  `$(labelCell).next()` traversal unreliable).

Wind direction ("NW (317)") is split with `/^([A-Za-z]+)\s*\(([\d.]+)\)/` into a compass
label and a degree number.

## Scope: current readings only

The station page also reports its own daily/monthly/annual min/max aggregates for most
metrics. **v1 does not capture these** — only the "Actual" (current) value per section,
since our own CSV history is what tracks trends over time; the station's aggregates would
be redundant and are a documented future extension, not built now.

## Testing offline

`src/main/adapters/http/__fixtures__/mb3-sample.html` is a saved copy of the live page
(raw bytes, Windows-1252). To test the parser without hitting the live site:

```bash
npm run build:main
node -e "
const fs = require('fs');
const { parseDavisPage } = require('./dist/main/adapters/http/parse-davis-page.js');
const buf = fs.readFileSync('./src/main/adapters/http/__fixtures__/mb3-sample.html');
const html = new TextDecoder('windows-1252').decode(buf);
console.log(JSON.stringify(parseDavisPage(html, 'TEST'), null, 2));
"
```
