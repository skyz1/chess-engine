/* eslint-disable */
import { possibleTargetSquares } from './chessLogic';
import { GameState, Player, SquarePosition, SquareState } from './gameState';

export function hasLegalMovesLeft(gameState: GameState): boolean {
  let allMoves = 0;

  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      const square: SquareState = gameState.boardState[row][column];

      if (
        square.piece &&
        square.piece !== 'none' &&
        square.player === gameState.currentPlayer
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
}

export function getKingPosition(
  gameState: GameState,
  player: Player
): SquarePosition {
  const kingPosition = gameState.boardState
    .map((row, rowIndex) =>
      row.map((square, columnIndex) => {
        if (square.piece === 'king' && square.player === player) {
          return { row: rowIndex, column: columnIndex };
        }
        return null;
      })
    )
    .flat()
    .filter((square) => square !== null)[0] as SquarePosition;

  return kingPosition;
}

export function isCheck(gameState: GameState): boolean {
  return isCheckForPlayer(gameState, gameState.currentPlayer);
}

export function isCheckForPlayer(
  gameState: GameState,
  player: Player
): boolean {
  const kingPosition = getKingPosition(gameState, player);

  if (player === 'white') {
    return gameState.squaresAttackedByBlack.some(
      (square) =>
        square.row === kingPosition.row && square.column === kingPosition.column
    );
  }

  return gameState.squaresAttackedByWhite.some(
    (square) =>
      square.row === kingPosition.row && square.column === kingPosition.column
  );
}

export function isDraw(gameState: GameState): string | undefined {
  if (gameState.halfMovesSincePawnAction >= 100) {
    return '50-Move Rule';
  }

  const currentState = JSON.stringify(gameState.boardState);
  if (gameState.history.filter((state) => state === currentState).length >= 2) {
    return 'Repetition';
  }

  if (!isCheck(gameState) && !hasLegalMovesLeft(gameState)) {
    return 'Stalemate';
  }
}

export function isCheckmate(gameState: GameState): boolean {
  return isCheck(gameState) && !hasLegalMovesLeft(gameState);
}

export const isSquareUnderAttackByEnemy = (
  gameState: GameState,
  squarePosition: SquarePosition
): boolean => {
  const attackedSquares =
    gameState.currentPlayer === 'white'
      ? gameState.squaresAttackedByBlack
      : gameState.squaresAttackedByWhite;
  return attackedSquares.some(
    (attackedSquare) =>
      attackedSquare.row === squarePosition.row &&
      attackedSquare.column === squarePosition.column
  );
};
