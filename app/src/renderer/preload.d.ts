import { EngineHandler1, EngineHandler2 } from 'main/preload';

declare global {
  // eslint-disable-next-line no-unused-vars
  interface Window {
    engine1: EngineHandler1;
    engine2: EngineHandler2;
  }
}

export {};
