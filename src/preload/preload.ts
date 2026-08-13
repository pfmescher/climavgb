import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';
import { WeatherReading } from '../shared/weather-reading';
import { ClimavgbApi } from '../shared/climavgb-api';

const api: ClimavgbApi = {
  refresh: () => ipcRenderer.invoke('weather:refresh'),
  getHistory: (limit) => ipcRenderer.invoke('weather:get-history', limit),
  onUpdate: (callback) => {
    const listener = (_event: IpcRendererEvent, reading: WeatherReading) => callback(reading);
    ipcRenderer.on('weather:update', listener);
    return () => ipcRenderer.removeListener('weather:update', listener);
  },
};

contextBridge.exposeInMainWorld('climavgb', api);
