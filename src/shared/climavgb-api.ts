import { WeatherReading } from './weather-reading';

export interface ClimavgbApi {
  refresh(): Promise<WeatherReading | { error: string }>;
  onUpdate(callback: (reading: WeatherReading) => void): () => void;
  getHistory(limit?: number): Promise<WeatherReading[]>;
}

declare global {
  interface Window {
    climavgb: ClimavgbApi;
  }
}
