/* eslint-disable */
import {
  cloneGameState,
  getKingPosition,
  isSquareUnderAttackByEnemy,
  possibleTargetSquaresOfKing,
} from './chessLogic';
import { GameState, Player } from './gameState';

export const canCheckBeResolved = (gameState: GameState): boolean => {
  // for every piece get possible target squaresAttackedByBlack
  // then isCheck(gamestate);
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

export const isCheckmate = (gameState: GameState): boolean => {
  return isCheck(gameState)
    ? possibleTargetSquaresOfKing(gameState, getKingPosition(gameState)).every(
        (move) => isSquareUnderAttackByEnemy(gameState, move)
      )
    : false;
};

export const isDraw = (gameState: GameState): boolean => {
  // TODO: Not implemented yet
  return false;
};

export const isStalemate = (gameState: GameState): boolean => {
  // TODO: Not implemented yet
  return false;
};
