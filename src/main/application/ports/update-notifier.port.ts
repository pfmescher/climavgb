import { WeatherReading } from '../../../shared/weather-reading';

export interface UpdateNotifier {
  notify(reading: WeatherReading): void;
}
