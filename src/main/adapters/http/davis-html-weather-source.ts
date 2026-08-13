import { net } from 'electron';
import { WeatherReading } from '../../../shared/weather-reading';
import { WeatherSource } from '../../application/ports/weather-source.port';
import { parseDavisPage } from './parse-davis-page';

type FetchImpl = typeof net.fetch;

export class DavisHtmlWeatherSource implements WeatherSource {
  constructor(
    private readonly url: string,
    private readonly fetchImpl: FetchImpl = (...args) => net.fetch(...args),
  ) {}

  async fetchCurrentReading(): Promise<WeatherReading> {
    const response = await this.fetchImpl(this.url);
    const buffer = await response.arrayBuffer();
    // The station page is served as Windows-1252, not UTF-8 — decoding it
    // as UTF-8 corrupts every accented Spanish char and the degree sign.
    const html = new TextDecoder('windows-1252').decode(buffer);
    return parseDavisPage(html, new Date().toISOString());
  }
}
