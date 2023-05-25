// Disable no-unused-vars, broken for spread args
/* eslint no-unused-vars: off */
import { contextBridge, ipcRenderer } from 'electron';

const engine1Handler = {
  openEngine: () => ipcRenderer.invoke('engine-1-open') as Promise<string>,
  startEngine: (path: string) => ipcRenderer.invoke('engine-1-start', path),
  getBestMove: (fen: string) =>
    ipcRenderer.invoke('engine-1-get-best-move', fen) as Promise<string>,
  quit: () => ipcRenderer.invoke('engine-1-quit') as Promise<void>,
};

const engine2Handler = {
  openEngine: () => ipcRenderer.invoke('engine-2-open') as Promise<string>,
  startEngine: (path: string) => ipcRenderer.invoke('engine-2-start', path),
  getBestMove: (fen: string) =>
    ipcRenderer.invoke('engine-2-get-best-move', fen) as Promise<string>,
  quit: () => ipcRenderer.invoke('engine-2-quit') as Promise<void>,
};

contextBridge.exposeInMainWorld('engine1', engine1Handler);

contextBridge.exposeInMainWorld('engine2', engine2Handler);

export type EngineHandler1 = typeof engine1Handler;
export type EngineHandler2 = typeof engine2Handler;
