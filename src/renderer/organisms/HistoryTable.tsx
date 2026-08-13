import { WeatherReading } from '../../shared/weather-reading';

interface HistoryTableProps {
  history: WeatherReading[];
}

function fmt(value: number | null, unit: string, digits = 1): string {
  return value !== null ? `${value.toFixed(digits)} ${unit}` : '—';
}

export function HistoryTable({ history }: HistoryTableProps) {
  if (history.length === 0) {
    return <p className="history-table__empty">No history yet.</p>;
  }

  return (
    <table className="history-table">
      <thead>
        <tr>
          <th>Time</th>
          <th>Temp</th>
          <th>Humidity</th>
          <th>Wind</th>
          <th>Rain</th>
          <th>Pressure</th>
        </tr>
      </thead>
      <tbody>
        {history.map((reading) => (
          <tr key={reading.scrapedAt}>
            <td>{new Date(reading.scrapedAt).toLocaleString()}</td>
            <td>{fmt(reading.temperatureC, '°C')}</td>
            <td>{fmt(reading.humidityPct, '%', 0)}</td>
            <td>
              {fmt(reading.wind.speedKmh, 'km/h')}
              {reading.wind.directionLabel ? ` ${reading.wind.directionLabel}` : ''}
            </td>
            <td>{fmt(reading.rainDailyMm, 'mm')}</td>
            <td>{fmt(reading.pressureHpa, 'hPa')}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
