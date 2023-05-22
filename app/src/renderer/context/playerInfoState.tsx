import { ReactNode, createContext, useContext, useMemo, useState } from 'react';

interface Player {
  name: string;
  color: 'white' | 'black';
}

interface EnginePlayer extends Player {
  type: 'engine';
  enginePath: string;
  isWaitingForEngine: boolean;
  hasStarted: boolean;
}

interface HumanPlayer extends Player {
  type: 'human';
}

export interface PlayerInfo {
  player1: EnginePlayer | HumanPlayer;
  player2: EnginePlayer | HumanPlayer;
}

export const initialPlayerInfoState: PlayerInfo = {
  player1: {
    type: 'human',
    name: 'Player 1',
    color: 'white',
  },
  player2: {
    type: 'human',
    name: 'Player 2',
    color: 'black',
  },
};

export const PlayerInfoStateContext = createContext({
  playerInfoState: initialPlayerInfoState,
  setPlayerInfoState: (nextPlayerInfoState: PlayerInfo) => {},
});

export const usePlayerInfoState = () => useContext(PlayerInfoStateContext);

export function PlayerInfoStateProvider({ children }: { children: ReactNode }) {
  const [playerInfoState, setPlayerInfoState] = useState<PlayerInfo>(
    initialPlayerInfoState
  );

  const contextValue = useMemo(
    () => ({
      playerInfoState,
      setPlayerInfoState,
    }),
    [playerInfoState, setPlayerInfoState]
  );

  return (
    <PlayerInfoStateContext.Provider value={contextValue}>
      {children}
    </PlayerInfoStateContext.Provider>
  );
}
