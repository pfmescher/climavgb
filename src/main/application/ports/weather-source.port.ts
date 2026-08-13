import { WeatherReading } from '../../../shared/weather-reading';

export interface WeatherSource {
  fetchCurrentReading(): Promise<WeatherReading>;
}
