import { useEffect } from 'react';
import { NextGameState, movePiece } from 'renderer/ChessLogic/chessLogic';
import {
  boardToFEN,
  fieldToSquare,
} from 'renderer/ChessLogic/parser/fen_parser';
import { useGameState } from 'renderer/context/gameState';
import { useNewGameVisible } from 'renderer/context/newGameVIsibleState';
import {
  initialPlayerInfoState,
  usePlayerInfoState,
} from 'renderer/context/playerInfoState';

function EngineControl() {
  const { gameState, setGameState, outcome } = useGameState();
  const { playerInfoState, setPlayerInfoState } = usePlayerInfoState();
  false;
  const { newGameVisible } = useNewGameVisible();

  const quit = () => {
    if (playerInfoState.player1.type === 'engine') {
      window.engine1
        .quit()
        .finally(() => {
          const updatedPlayerInfo = playerInfoState;
          playerInfoState.player1.hasStarted = false;
          playerInfoState.player1.isWaitingForEngine = false;
          setPlayerInfoState(updatedPlayerInfo);
        })
        .catch(() => {
          console.log("Couldn't quit engine 1");
        });
      return;
    }

    if (playerInfoState.player2.type === 'engine') {
      window.engine2
        .quit()
        .finally(() => {
          const updatedPlayerInfo = playerInfoState;
          playerInfoState.player2.hasStarted = false;
          playerInfoState.player2.isWaitingForEngine = false;
          setPlayerInfoState(updatedPlayerInfo);
        })
        .catch(() => {
          console.log("Couldn't quit engine 2");
        });
    }
  };

  function parseBestmoveCommand(command: string): NextGameState {
    const moveString = command
      .split('bestmove ')[1]
      .split(' ')[0]
      .replace(/\s+/g, '');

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

    return movePiece(gameState, fromPosition, toPosition);
  }

  const getBestMoveForPosition = () => {
    if (
      playerInfoState.player1.type === 'engine' &&
      playerInfoState.player1.color === gameState.currentPlayer
    ) {
      const updatedPlayerInfo = playerInfoState;
      playerInfoState.player1.isWaitingForEngine = true;
      setPlayerInfoState(updatedPlayerInfo);

      window.engine1
        .getBestMove(boardToFEN(gameState))
        .then((bestmove) => {
          setGameState(parseBestmoveCommand(bestmove));
          const updatedPlayerInfoAfter = playerInfoState;
          playerInfoState.player1.isWaitingForEngine = false;
          setPlayerInfoState(updatedPlayerInfoAfter);
          return null;
        })
        .catch(() => {
          const updatedPlayerInfoAfter = playerInfoState;
          playerInfoState.player1.isWaitingForEngine = false;
          setPlayerInfoState(updatedPlayerInfoAfter);
        });
      return;
    }

    if (
      playerInfoState.player2.type === 'engine' &&
      playerInfoState.player2.color === gameState.currentPlayer
    ) {
      const updatedPlayerInfo = playerInfoState;
      playerInfoState.player2.isWaitingForEngine = true;
      setPlayerInfoState(updatedPlayerInfo);

      window.engine2
        .getBestMove(boardToFEN(gameState))
        .then((bestmove) => {
          setGameState(parseBestmoveCommand(bestmove));
          const updatedPlayerInfoAfter = playerInfoState;
          playerInfoState.player2.isWaitingForEngine = false;
          setPlayerInfoState(updatedPlayerInfoAfter);
          return null;
        })
        .catch(() => {
          const updatedPlayerInfoAfter = playerInfoState;
          playerInfoState.player2.isWaitingForEngine = false;
          setPlayerInfoState(updatedPlayerInfoAfter);
        });
      return;
    }
  };

  useEffect(() => {
    if (outcome) {
      setPlayerInfoState(initialPlayerInfoState);
      quit();
    }
  }, [outcome]);

  useEffect(() => {
    if (outcome || newGameVisible) {
      return;
    }

    if (
      playerInfoState.player1.type === 'engine' &&
      gameState.currentPlayer === playerInfoState.player1.color &&
      playerInfoState.player1.isWaitingForEngine === false
    ) {
      getBestMoveForPosition();
      return;
    }

    if (
      playerInfoState.player2.type === 'engine' &&
      gameState.currentPlayer === playerInfoState.player2.color &&
      playerInfoState.player2.isWaitingForEngine === false
    ) {
      getBestMoveForPosition();
    }
  }, [gameState, gameState.currentPlayer, playerInfoState]);

  return <div />;
}

export default EngineControl;
