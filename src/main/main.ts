import { app, BrowserWindow, Tray, Menu, ipcMain } from 'electron';
import * as path from 'path';
import { DavisHtmlWeatherSource } from './adapters/http/davis-html-weather-source';
import { CsvHistoryRepository } from './adapters/csv/csv-history-repository';
import { ElectronUpdateNotifier } from './adapters/electron/electron-update-notifier';
import { PollWeatherUseCase } from './application/poll-weather.usecase';
import { WeatherReading } from '../shared/weather-reading';

const STATION_URL = 'https://coopluzvgb.com.ar/davis/mb3.htm';
const DEFAULT_POLL_INTERVAL_MS = 15 * 60 * 1000;

let mainWindow: BrowserWindow | undefined;
let tray: Tray | undefined;

// getAppPath() resolves inside app.asar in a packaged build, which is
// read-only — history data must live in the writable per-user data dir.
const historyRepository = new CsvHistoryRepository(path.join(app.getPath('userData'), 'data', 'history.csv'));
const weatherSource = new DavisHtmlWeatherSource(STATION_URL);
const updateNotifier = new ElectronUpdateNotifier(() => mainWindow);
const pollUseCase = new PollWeatherUseCase(weatherSource, historyRepository, updateNotifier);

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 480,
    height: 760,
    icon: path.join(app.getAppPath(), 'assets/icon.png'),
    webPreferences: {
      preload: path.join(app.getAppPath(), 'dist/preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(app.getAppPath(), 'dist/renderer/index.html'));

  // Electron's 'minimize' event isn't cancelable (no preventDefault), so
  // instead of trying to intercept the minimize we just hide the window
  // right after it fires — the tray icon is the only way back to it.
  mainWindow.on('minimize', () => {
    mainWindow?.hide();
  });
}

function schedulePolling(): void {
  const pollIntervalMs = Number(process.env.CLIMAVGB_POLL_INTERVAL_MS) || DEFAULT_POLL_INTERVAL_MS;

  const tick = async (): Promise<void> => {
    try {
      await pollUseCase.execute();
    } catch (error) {
      console.error('[climavgb] poll failed:', error);
    }
    const next = new Date(Date.now() + pollIntervalMs);
    console.log(`[climavgb] next poll scheduled for ${next.toISOString()}`);
  };

  tick();
  setInterval(tick, pollIntervalMs);
}

function registerIpcHandlers(): void {
  ipcMain.handle('weather:refresh', async (): Promise<WeatherReading | { error: string }> => {
    try {
      return await pollUseCase.execute();
    } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) };
    }
  });

  ipcMain.handle('weather:get-history', async (_event, limit?: number): Promise<WeatherReading[]> => {
    const all = await historyRepository.readAll();
    return typeof limit === 'number' ? all.slice(-limit) : all;
  });
}

app.whenReady().then(() => {
  createWindow();
  registerIpcHandlers();

  tray = new Tray(path.join(app.getAppPath(), 'assets/icon.png'));
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show App', click: () => mainWindow?.show() },
    { label: 'Quit', click: () => app.quit() },
  ]);
  tray.setToolTip('climavgb');
  tray.setContextMenu(contextMenu);
  tray.on('click', () => mainWindow?.show());

  schedulePolling();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
