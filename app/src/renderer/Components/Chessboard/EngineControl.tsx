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

  const quit = () =>
    window.engine.quit().finally(() => {
      setEngineStarted(false);
      setWaitingForEngine(false);
    });

  useEffect(() => {
    if (outcome) {
      quit();
    }
  }, [outcome]);

  function parseBestmoveCommand(command: string): GameState {
    const moveString = command.split('bestmove ')[1].split(' ')[0];

    if (moveString.length === 5) {
      const from = moveString.slice(0, 2);
      const to = moveString.slice(2, 4);
      const pieceFirstLetter = moveString.slice(4, 5);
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

      return {
        type: 'no promotion',
        gameState: newGameState[piece[pieceFirstLetter] ?? 'queen'],
      };
    }

    const from = moveString.slice(0, 2);
    const to = moveString.slice(2, 4);
    const fromPosition = fieldToSquare(from);
    const toPosition = fieldToSquare(to);

    addMadeMove(gameState, fromPosition, toPosition);
    return movePiece(gameState, fromPosition, toPosition);
  }

  const getBestMoveForPosition = () => {
    setWaitingForEngine(true);
    window.engine
      .getBestMove(boardToFEN(gameState))
      .then((bestmove) => {
        setGameState(parseBestmoveCommand(bestmove));
        setWaitingForEngine(false);
      })
      .catch(() => {
        setEngineStarted(false);
        setWaitingForEngine(false);
      });
  };

  return (
    <>
      <button
        type="button"
        onClick={() =>
          window.engine.openEngine().then(setEnginePath).then(quit)
        }
      >
        Choose Engine
      </button>
      <button
        type="button"
        onClick={() =>
          window.engine
            .startEngine(enginePath)
            .then(() => setEngineStarted(true))
        }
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
