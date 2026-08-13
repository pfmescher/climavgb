import { WeatherReading } from '../../../shared/weather-reading';

export interface HistoryRepository {
  append(reading: WeatherReading): Promise<void>;
  readAll(): Promise<WeatherReading[]>;
}
