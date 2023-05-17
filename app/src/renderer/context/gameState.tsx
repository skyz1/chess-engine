/* eslint-disable no-unused-vars */
import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { isCheckmate, isDraw } from 'renderer/ChessLogic/check';
import {
  NextGameState,
  PromotionOptions,
  initialGameState,
} from '../ChessLogic/chessLogic';
import { GameState, Player } from '../ChessLogic/gameState';

export type Outcome = undefined | Player | 'draw';

export const GameStateContext = createContext({
  gameState: initialGameState,
  promotionOptions: undefined as PromotionOptions | undefined,
  setGameState: (nextGameState: NextGameState) => {},
  outcome: undefined as Outcome,
});

export const useGameState = () => useContext(GameStateContext);

function opponent(player: Player): Player {
  return player === 'white' ? 'black' : 'white';
}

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
    () => ({
      gameState,
      promotionOptions,
      setGameState,
      outcome: isCheckmate(gameState)
        ? opponent(gameState.currentPlayer)
        : isDraw(gameState)
        ? ('draw' as const)
        : undefined,
    }),
    [gameState, promotionOptions, setGameState]
  );

  return (
    <GameStateContext.Provider value={contextValue}>
      {children}
    </GameStateContext.Provider>
  );
}
