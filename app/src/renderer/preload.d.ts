import { EngineHandler } from 'main/preload';

declare global {
  // eslint-disable-next-line no-unused-vars
  interface Window {
    engine: EngineHandler;
  }
}

export {};
