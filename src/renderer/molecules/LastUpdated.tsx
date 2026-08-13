import { WeatherReading } from '../../shared/weather-reading';
import { StatusText } from '../atoms/StatusText';

interface LastUpdatedProps {
  reading: WeatherReading | null;
}

export function LastUpdated({ reading }: LastUpdatedProps) {
  if (!reading) {
    return <StatusText>Loading…</StatusText>;
  }

  const scraped = new Date(reading.scrapedAt);
  const scrapedLabel = Number.isNaN(scraped.getTime()) ? reading.scrapedAt : scraped.toLocaleTimeString();

  return (
    <StatusText>
      Station reading {reading.stationDate} {reading.stationTime} · fetched {scrapedLabel}
    </StatusText>
  );
}
