import * as cheerio from 'cheerio';
import { WeatherReading, WindReading } from '../../../shared/weather-reading';

type Doc = cheerio.CheerioAPI;
type Scope = cheerio.Cheerio<any>;

function normalize(text: string): string {
  return text.replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
}

function parseNumber(text: string): number | null {
  const match = text.match(/-?\d+(?:\.\d+)?/);
  return match ? parseFloat(match[0]) : null;
}

function numberOrNull(text: string | null): number | null {
  return text !== null ? parseNumber(text) : null;
}

// Section headers are the only cells using this background color, so this
// is a reliable anchor even though the surrounding table markup is broken.
const SECTION_HEADER_BGCOLOR = '#3399CC';

function findSectionTable($: Doc, labelSubstring: string): Scope | null {
  const headers = $(`td[bgcolor="${SECTION_HEADER_BGCOLOR}"]`).toArray();
  const target = headers.find((el) =>
    normalize($(el).text()).toUpperCase().includes(labelSubstring.toUpperCase()),
  );
  if (!target) return null;
  const table = $(target).closest('table');
  return table.length ? table : null;
}

// Sub-tables (e.g. the two "Sensacion Termica" panels) share their parent
// section's outer table, so a sub-header lookup must scope further before
// reading values, or it will read the wrong panel's "Actual" row.
function findSubTable($: Doc, scope: Scope, subLabel: string): Scope | null {
  const cells = scope.find('td').toArray();
  const target = cells.find((el) => normalize($(el).text()).toUpperCase() === subLabel.toUpperCase());
  if (!target) return null;
  const table = $(target).closest('table');
  return table.length ? table : null;
}

// The markup has no consistent tr/td column structure (stray unclosed
// <center> tags break naive sibling traversal), so values are found as
// "the next non-empty td after the matching label td", in document order.
function valueAfterLabel($: Doc, scope: Scope, label: string): string | null {
  const cells = scope.find('td').toArray();
  const idx = cells.findIndex((el) => normalize($(el).text()).toUpperCase() === label.toUpperCase());
  if (idx === -1) return null;
  for (let i = idx + 1; i < cells.length; i++) {
    const text = normalize($(cells[i]).text());
    if (text) return text;
  }
  return null;
}

function actualNumber($: Doc, sectionLabel: string): number | null {
  const table = findSectionTable($, sectionLabel);
  if (!table) return null;
  return numberOrNull(valueAfterLabel($, table, 'Actual'));
}

function parseWind($: Doc): WindReading {
  const table = findSectionTable($, 'VIENTO');
  if (!table) return { speedKmh: null, directionLabel: null, directionDegrees: null };

  const speedText = valueAfterLabel($, table, 'Velocidad');
  const sectorText = valueAfterLabel($, table, 'Del Sector');

  let directionLabel: string | null = null;
  let directionDegrees: number | null = null;
  if (sectorText) {
    const match = sectorText.match(/^([A-Za-z]+)\s*\(([\d.]+)\)/);
    if (match) {
      directionLabel = match[1];
      directionDegrees = parseFloat(match[2]);
    }
  }

  return { speedKmh: numberOrNull(speedText), directionLabel, directionDegrees };
}

function parseSensacionTermica($: Doc): { windChillC: number | null; heatIndexC: number | null } {
  const section = findSectionTable($, 'SENSACION TERMICA');
  if (!section) return { windChillC: null, heatIndexC: null };

  const windTable = findSubTable($, section, 'Temperatura y Viento');
  const humidityTable = findSubTable($, section, 'Temperatura y Humedad');

  return {
    windChillC: windTable ? numberOrNull(valueAfterLabel($, windTable, 'Actual')) : null,
    heatIndexC: humidityTable ? numberOrNull(valueAfterLabel($, humidityTable, 'Actual')) : null,
  };
}

function parseStationTimestamp($: Doc): { stationDate: string; stationTime: string } {
  let stationDate = '';
  let stationTime = '';
  $('td').each((_, el) => {
    const text = normalize($(el).text());
    const dateMatch = text.match(/FECHA:\s*(.+)/i);
    const timeMatch = text.match(/HORA:\s*(.+)/i);
    if (dateMatch) stationDate = dateMatch[1].trim();
    if (timeMatch) stationTime = timeMatch[1].trim();
  });
  return { stationDate, stationTime };
}

export function parseDavisPage(html: string, scrapedAt: string = new Date().toISOString()): WeatherReading {
  const $ = cheerio.load(html);

  const { stationDate, stationTime } = parseStationTimestamp($);
  const { windChillC, heatIndexC } = parseSensacionTermica($);

  const lluviaTable = findSectionTable($, 'LLUVIA');
  const etTable = findSectionTable($, 'EVAPOTRANSPIRACION');

  return {
    scrapedAt,
    stationDate,
    stationTime,
    temperatureC: actualNumber($, 'TEMPERATURA'),
    humidityPct: actualNumber($, 'HUMEDAD'),
    dewPointC: actualNumber($, 'PUNTO DE ROCIO'),
    windChillC,
    heatIndexC,
    pressureHpa: actualNumber($, 'PRESION BAROMETRICA'),
    wind: parseWind($),
    rainDailyMm: lluviaTable ? numberOrNull(valueAfterLabel($, lluviaTable, 'Diaria')) : null,
    rainIntensityMmH: lluviaTable ? numberOrNull(valueAfterLabel($, lluviaTable, 'Intensidad')) : null,
    etDailyMm: etTable ? numberOrNull(valueAfterLabel($, etTable, 'Diaria')) : null,
    solarRadiationWm2: actualNumber($, 'RADIACION SOLAR'),
  };
}
