import { BrowserWindow } from 'electron';
import { WeatherReading } from '../../../shared/weather-reading';
import { UpdateNotifier } from '../../application/ports/update-notifier.port';

export class ElectronUpdateNotifier implements UpdateNotifier {
  constructor(private readonly getWindow: () => BrowserWindow | undefined) {}

  notify(reading: WeatherReading): void {
    const window = this.getWindow();
    if (window && !window.isDestroyed()) {
      window.webContents.send('weather:update', reading);
    }
  }
}
