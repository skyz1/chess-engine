// Disable no-unused-vars, broken for spread args
/* eslint no-unused-vars: off */
import { contextBridge, ipcRenderer } from 'electron';

const engineHandler = {
  openEngine: () => ipcRenderer.invoke('engine-open') as Promise<string>,
  startEngine: (path: string) => ipcRenderer.invoke('engine-start', path),
  getBestMove: (fen: string) =>
    ipcRenderer.invoke('engine-get-best-move', fen) as Promise<string>,
  quit: () => ipcRenderer.invoke('engine-quit') as Promise<void>,
};

contextBridge.exposeInMainWorld('engine', engineHandler);

export type EngineHandler = typeof engineHandler;
