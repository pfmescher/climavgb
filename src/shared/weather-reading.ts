export interface WindReading {
  speedKmh: number | null;
  directionLabel: string | null;
  directionDegrees: number | null;
}

export interface WeatherReading {
  scrapedAt: string;
  stationDate: string;
  stationTime: string;
  temperatureC: number | null;
  humidityPct: number | null;
  dewPointC: number | null;
  windChillC: number | null;
  heatIndexC: number | null;
  pressureHpa: number | null;
  wind: WindReading;
  rainDailyMm: number | null;
  rainIntensityMmH: number | null;
  etDailyMm: number | null;
  solarRadiationWm2: number | null;
}
