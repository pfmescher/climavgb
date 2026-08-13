import { WeatherReading } from '../../shared/weather-reading';
import { WeatherSource } from './ports/weather-source.port';
import { HistoryRepository } from './ports/history-repository.port';
import { UpdateNotifier } from './ports/update-notifier.port';

export class PollWeatherUseCase {
  constructor(
    private readonly source: WeatherSource,
    private readonly repository: HistoryRepository,
    private readonly notifier: UpdateNotifier,
  ) {}

  async execute(): Promise<WeatherReading> {
    const reading = await this.source.fetchCurrentReading();
    await this.repository.append(reading);
    this.notifier.notify(reading);
    return reading;
  }
}
