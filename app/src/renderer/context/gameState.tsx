/* eslint-disable no-unused-vars */
import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  NextGameState,
  PromotionOptions,
  initialGameState,
} from '../ChessLogic/chessLogic';
import { GameState } from '../ChessLogic/gameState';

export const GameStateContext = createContext({
  gameState: initialGameState,
  promotionOptions: undefined as PromotionOptions | undefined,
  setGameState: (nextGameState: NextGameState) => {},
});

export const useGameState = () => useContext(GameStateContext);

export function GameStateProvider({ children }: { children: ReactNode }) {
  const [gameState, setCurrentGameState] =
    useState<GameState>(initialGameState);
  const [promotionOptions, setPromotionOptions] = useState<PromotionOptions>();

  const setGameState = useCallback(
    (nextGameState: NextGameState) => {
      if (nextGameState.type === 'no promotion') {
        setCurrentGameState(nextGameState.gameState);
        setPromotionOptions(undefined);
      } else {
        setPromotionOptions(nextGameState);
      }
    },
    [setCurrentGameState, setPromotionOptions]
  );

  const contextValue = useMemo(
    () => ({ gameState, promotionOptions, setGameState }),
    [gameState, promotionOptions, setGameState]
  );

  return (
    <GameStateContext.Provider value={contextValue}>
      {children}
    </GameStateContext.Provider>
  );
}
