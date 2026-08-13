import { WeatherReading } from '../../shared/weather-reading';
import { MetricCard } from '../molecules/MetricCard';
import { MetricValue } from '../atoms/MetricValue';

interface CurrentConditionsGridProps {
  reading: WeatherReading | null;
}

export function CurrentConditionsGrid({ reading }: CurrentConditionsGridProps) {
  if (!reading) {
    return <div className="current-conditions-grid current-conditions-grid--empty">Waiting for first reading…</div>;
  }

  return (
    <div className="current-conditions-grid">
      <MetricCard label="Temperatura">
        <MetricValue value={reading.temperatureC} unit="°C" />
      </MetricCard>
      <MetricCard label="Humedad">
        <MetricValue value={reading.humidityPct} unit="%" digits={0} />
      </MetricCard>
      <MetricCard label="Punto de Rocío">
        <MetricValue value={reading.dewPointC} unit="°C" />
      </MetricCard>
      <MetricCard label="Sensación (viento)">
        <MetricValue value={reading.windChillC} unit="°C" />
      </MetricCard>
      <MetricCard label="Sensación (humedad)">
        <MetricValue value={reading.heatIndexC} unit="°C" />
      </MetricCard>
      <MetricCard label="Presión">
        <MetricValue value={reading.pressureHpa} unit="hPa" />
      </MetricCard>
      <MetricCard label="Viento">
        <MetricValue value={reading.wind.speedKmh} unit="km/h" />
        {reading.wind.directionLabel && (
          <span className="metric-card__extra">
            {' '}
            {reading.wind.directionLabel} ({reading.wind.directionDegrees}°)
          </span>
        )}
      </MetricCard>
      <MetricCard label="Lluvia diaria">
        <MetricValue value={reading.rainDailyMm} unit="mm" />
      </MetricCard>
      <MetricCard label="Intensidad lluvia">
        <MetricValue value={reading.rainIntensityMmH} unit="mm/h" />
      </MetricCard>
      <MetricCard label="ET diaria">
        <MetricValue value={reading.etDailyMm} unit="mm" digits={2} />
      </MetricCard>
      <MetricCard label="Radiación solar">
        <MetricValue value={reading.solarRadiationWm2} unit="W/m²" digits={0} />
      </MetricCard>
    </div>
  );
}
