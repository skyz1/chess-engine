/* eslint-disable */
import {
  cloneGameState,
  getKingPosition,
  isSquareUnderAttackByEnemy,
  possibleTargetSquares,
  possibleTargetSquaresOfKing,
} from './chessLogic';
import { GameState, Player, SquarePosition, SquareState } from './gameState';

export const hasMovesLeft = (gameState: GameState): boolean => {
  const allMoves = 0;

  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      const square: SquareState = gameState.boardState[row][column];

      if (
        square.piece &&
        square.piece.piece !== 'none' &&
        square.piece.player === gameState.currentPlayer
      ) {
        const possibleMoves = possibleTargetSquares(
          gameState,
          { row, column },
          false
        );

        allMoves += possibleMoves.length;
      }
    }
  }

  if (allMoves === 0) {
    return false;
  }

  return true;
};

export const isCheckForPlayer = (
  gameState: GameState,
  player: Player
): boolean => {
  const clonedGameState = cloneGameState(gameState);
  clonedGameState.currentPlayer = player;

  return isCheck(clonedGameState);
};

export const isCheck = (gameState: GameState): boolean => {
  const kingPosition = getKingPosition(gameState);

  if (gameState.currentPlayer === 'white') {
    return gameState.squaresAttackedByBlack.some(
      (square) =>
        square.row === kingPosition.row && square.column === kingPosition.column
    );
  }

  return gameState.squaresAttackedByWhite.some(
    (square) =>
      square.row === kingPosition.row && square.column === kingPosition.column
  );
};

export const isStalemate = (gameState: GameState): boolean => {
  return hasMovesLeft(gameState);
};

export const isCheckmate = (gameState: GameState): boolean => {
  console.log(isCheck(gameState));

  return isCheck(gameState) && !hasMovesLeft(gameState);
};
