import { createContext, useContext, useEffect, useState } from 'react';
import { initialGameState } from '../ChessLogic/chessLogic';
import { GameState } from '../ChessLogic/gameState';

export const GameStateContext = createContext({
  gameState: initialGameState,
  setGameState: (gameState: GameState) => {},
});

export const useGameState = () => useContext(GameStateContext);

export function GameStateProvider({ children }: { children: React.ReactNode }) {
  const [gameState, setGameState] = useState<GameState>(initialGameState);

  return (
    <GameStateContext.Provider value={{ gameState, setGameState }}>
      {children}
    </GameStateContext.Provider>
  );
}
