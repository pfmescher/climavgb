import * as fs from 'fs';
import * as path from 'path';
import { WeatherReading } from '../../../shared/weather-reading';
import { HistoryRepository } from '../../application/ports/history-repository.port';

const COLUMNS = [
  'scrapedAt',
  'stationDate',
  'stationTime',
  'temperatureC',
  'humidityPct',
  'dewPointC',
  'windChillC',
  'heatIndexC',
  'pressureHpa',
  'windSpeedKmh',
  'windDirectionLabel',
  'windDirectionDegrees',
  'rainDailyMm',
  'rainIntensityMmH',
  'etDailyMm',
  'solarRadiationWm2',
] as const;

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function cell(value: string | number | null): string {
  return csvEscape(value === null || value === undefined ? '' : String(value));
}

function toRow(reading: WeatherReading): string {
  return [
    cell(reading.scrapedAt),
    cell(reading.stationDate),
    cell(reading.stationTime),
    cell(reading.temperatureC),
    cell(reading.humidityPct),
    cell(reading.dewPointC),
    cell(reading.windChillC),
    cell(reading.heatIndexC),
    cell(reading.pressureHpa),
    cell(reading.wind.speedKmh),
    cell(reading.wind.directionLabel),
    cell(reading.wind.directionDegrees),
    cell(reading.rainDailyMm),
    cell(reading.rainIntensityMmH),
    cell(reading.etDailyMm),
    cell(reading.solarRadiationWm2),
  ].join(',');
}

// Minimal RFC 4180 parser (quoted fields, doubled-quote escaping) — no
// library needed since we fully control both the writer and the columns.
function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      cells.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}

function numOrNull(value: string): number | null {
  return value === '' ? null : Number(value);
}

function strOrNull(value: string): string | null {
  return value === '' ? null : value;
}

function fromRow(cells: string[]): WeatherReading {
  const [
    scrapedAt,
    stationDate,
    stationTime,
    temperatureC,
    humidityPct,
    dewPointC,
    windChillC,
    heatIndexC,
    pressureHpa,
    windSpeedKmh,
    windDirectionLabel,
    windDirectionDegrees,
    rainDailyMm,
    rainIntensityMmH,
    etDailyMm,
    solarRadiationWm2,
  ] = cells;

  return {
    scrapedAt,
    stationDate,
    stationTime,
    temperatureC: numOrNull(temperatureC),
    humidityPct: numOrNull(humidityPct),
    dewPointC: numOrNull(dewPointC),
    windChillC: numOrNull(windChillC),
    heatIndexC: numOrNull(heatIndexC),
    pressureHpa: numOrNull(pressureHpa),
    wind: {
      speedKmh: numOrNull(windSpeedKmh),
      directionLabel: strOrNull(windDirectionLabel),
      directionDegrees: numOrNull(windDirectionDegrees),
    },
    rainDailyMm: numOrNull(rainDailyMm),
    rainIntensityMmH: numOrNull(rainIntensityMmH),
    etDailyMm: numOrNull(etDailyMm),
    solarRadiationWm2: numOrNull(solarRadiationWm2),
  };
}

export class CsvHistoryRepository implements HistoryRepository {
  constructor(private readonly filePath: string) {}

  async append(reading: WeatherReading): Promise<void> {
    await fs.promises.mkdir(path.dirname(this.filePath), { recursive: true });
    const isNewFile = !fs.existsSync(this.filePath) || fs.statSync(this.filePath).size === 0;
    const lines = isNewFile ? [COLUMNS.join(','), toRow(reading)] : [toRow(reading)];
    await fs.promises.appendFile(this.filePath, lines.join('\n') + '\n', 'utf-8');
  }

  async readAll(): Promise<WeatherReading[]> {
    if (!fs.existsSync(this.filePath)) return [];
    const content = await fs.promises.readFile(this.filePath, 'utf-8');
    const lines = content.split('\n').filter((line) => line.trim().length > 0);
    if (lines.length <= 1) return [];
    return lines.slice(1).map((line) => fromRow(parseCsvLine(line)));
  }
}
