import { ReactNode, createContext, useContext, useMemo, useState } from 'react';

export const NewGameVisibleContext = createContext({
  newGameVisible: false,
  setNewGameVisible: (nextNewGameVisible: boolean) => {},
});

export const useNewGameVisible = () => useContext(NewGameVisibleContext);

export function NewGameVisibleProvider({ children }: { children: ReactNode }) {
  const [newGameVisible, setNewGameVisible] = useState<boolean>(true);

  const contextValue = useMemo(
    () => ({
      newGameVisible,
      setNewGameVisible,
    }),
    [newGameVisible, setNewGameVisible]
  );

  return (
    <NewGameVisibleContext.Provider value={contextValue}>
      {children}
    </NewGameVisibleContext.Provider>
  );
}
