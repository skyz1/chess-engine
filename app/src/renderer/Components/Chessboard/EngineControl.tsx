import { useEffect, useState } from 'react';
import { addMadeMove } from 'renderer/ChessLogic/algebraicNotation';
import { movePiece } from 'renderer/ChessLogic/chessLogic';
import { boardToFEN, fieldToSquare } from 'renderer/ChessLogic/parser';
import { useGameState } from 'renderer/context/gameState';

function EngineControl() {
  const { gameState, setGameState, outcome } = useGameState();

  const [enginePath, setEnginePath] = useState<string>('');
  const [engineStarted, setEngineStarted] = useState<boolean>(false);
  const [waitingForEngine, setWaitingForEngine] = useState<boolean>(false);

  // Register handler for opening engine
  useEffect(() => {
    const selectedFileHandler = (path: unknown) => {
      if (typeof path === 'string') setEnginePath(path);
    };
    window.electron.ipcRenderer.on('selected-file', selectedFileHandler);

    return () => {
      window.electron.ipcRenderer.removeEventListener(
        'selected-file',
        selectedFileHandler
      );
    };
  }, [setEnginePath]);

  useEffect(() => {
    if (enginePath !== '') {
      window.electron.ipcRenderer.on('uci-engine-output', (event) => {
        // if event includes 'bestmove' then parse it and make the move
        if (event.indexOf('bestmove') !== -1) {
          const bestMove = event.split('bestmove ')[1].split(' ')[0];

          if (bestMove.length === 5) {
            const from = bestMove.slice(0, 2);
            const to = bestMove.slice(2, 4);
            const pieceFirstLetter = bestMove.slice(4, 5);
            const fromPosition = fieldToSquare(from);
            const toPosition = fieldToSquare(to);

            const piece = {
              q: 'queen',
              r: 'rook',
              b: 'bishop',
              n: 'knight',
            };

            addMadeMove(gameState, fromPosition, toPosition);
            const newGameState = movePiece(gameState, fromPosition, toPosition);

            setGameState({
              type: 'no promotion',
              gameState: newGameState[piece[pieceFirstLetter] ?? 'queen'],
            });

            setWaitingForEngine(false);

            return;
          }

          const from = bestMove.slice(0, 2);
          const to = bestMove.slice(2, 4);
          const fromPosition = fieldToSquare(from);
          const toPosition = fieldToSquare(to);

          addMadeMove(gameState, fromPosition, toPosition);
          const newGameState = movePiece(gameState, fromPosition, toPosition);

          setGameState(newGameState);

          setWaitingForEngine(false);
        }
      });

      // if (engineStarted && !waitingForEngine) {
      //   window.electron.ipcRenderer.sendMessage('uci-engine-command', [
      //     `position fen ${boardToFEN(gameState)}`,
      //     'go movetime 1000',
      //   ]);

      //   setWaitingForEngine(true);
      // }
    }

    // remove all listeners when component unmounts
    return () => {
      window.electron.ipcRenderer.removeAllListeners('uci-engine-output');
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enginePath, gameState, engineStarted]);

  const startEngine = () => {
    window.electron.ipcRenderer.sendMessage('start-uci-engine', [enginePath]);

    setEngineStarted(true);
  };

  useEffect(() => {
    if (outcome) {
      window.electron.ipcRenderer.sendMessage('uci-engine-command', ['stop']);
      setEngineStarted(false);
      setWaitingForEngine(false);
    }
  }, [outcome]);

  const getBestMoveForPosition = () => {
    setWaitingForEngine(true);
    window.electron.ipcRenderer.sendMessage('uci-engine-command', [
      `position fen ${boardToFEN(gameState)}`,
      'go movetime 1000',
    ]);
  };

  return (
    <>
      <button
        type="button"
        onClick={() =>
          window.electron.ipcRenderer.sendMessage('open-file-dialog', ['ping'])
        }
      >
        Choose Engine
      </button>
      <button
        type="button"
        onClick={startEngine}
        disabled={enginePath === '' || engineStarted === true}
      >
        Start Engine
      </button>
      <button
        type="button"
        onClick={getBestMoveForPosition}
        disabled={
          enginePath === '' ||
          engineStarted === false ||
          waitingForEngine === true
        }
      >
        Get Best Move
      </button>
    </>
  );
}

export default EngineControl;
