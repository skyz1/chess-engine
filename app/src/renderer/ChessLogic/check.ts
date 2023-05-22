/* eslint-disable */
import { possibleTargetSquares, stringifyBoardState } from './chessLogic';
import {
  GameState,
  Piece,
  Player,
  SquarePosition,
  SquareState,
} from './gameState';
import { countPieces } from './statusInfo';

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
        const possibleMoves = possibleTargetSquares(gameState, { row, column });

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
  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      const square: SquareState = gameState.boardState[row][column];

      if (square.piece === 'king' && square.player === player) {
        return { row, column };
      }
    }
  }

  throw new Error('Invalid gameState');
}

export function isCheck(gameState: GameState): boolean {
  console.log(gameState);
  
  return isPlayerInCheck(gameState, gameState.currentPlayer);
}

export function isPlayerInCheck(gameState: GameState, player: Player): boolean {
  const { row, column } = getKingPosition(gameState, player);
  return isFieldUnderSimpleAttackByOpponent(gameState, player, row, column);
}

export function isFieldUnderSimpleAttackByOpponent(
  gameState: GameState,
  player: Player,
  row: number,
  column: number
): boolean {
  const enemy = player === 'black' ? 'white' : 'black';

  function isEnemyPiece(
    row: number,
    column: number,
    piece: Piece,
    checkIndex: boolean = false
  ) {
    if (!checkIndex && (row < 0 || row >= 8 || column < 0 || column >= 8)) {
      return false;
    }
    const target = gameState.boardState[row][column];
    return target.piece === piece && target.player === enemy;
  }

  // Checks for piece or queen
  function isEnemyPieceInDirection(
    row: number,
    column: number,
    piece: Piece,
    direction: SquarePosition
  ) {
    const { row: deltaRow, column: deltaColumn } = direction;
    row += deltaRow;
    column += deltaColumn;

    while (row >= 0 && row < 8 && column >= 0 && column < 8) {
      const target = gameState.boardState[row][column];
      if (target.piece !== 'none') {
        return (
          (target.piece === piece || target.piece === 'queen') &&
          target.player === enemy
        );
      }

      row += deltaRow;
      column += deltaColumn;
    }
    return false;
  }

  // Pawn
  const direction = player === 'white' ? -1 : 1;
  if (
    row + direction < 8 &&
    row + direction >= 0 &&
    ((column > 0 && isEnemyPiece(row + direction, column - 1, 'pawn')) ||
      (column < 7 && isEnemyPiece(row + direction, column + 1, 'pawn')))
  ) {
    return true;
  }

  // King
  if (
    [
      { row: row + 1, column: column + 1 },
      { row: row, column: column + 1 },
      { row: row - 1, column: column + 1 },
      { row: row + 1, column: column },
      { row: row - 1, column: column },
      { row: row + 1, column: column - 1 },
      { row: row, column: column - 1 },
      { row: row - 1, column: column - 1 },
    ].some(({ row, column }) => isEnemyPiece(row, column, 'king'))
  ) {
    return true;
  }

  // Knight
  if (
    [
      { row: row - 2, column: column - 1 },
      { row: row - 2, column: column + 1 },
      { row: row - 1, column: column - 2 },
      { row: row - 1, column: column + 2 },
      { row: row + 1, column: column - 2 },
      { row: row + 1, column: column + 2 },
      { row: row + 2, column: column - 1 },
      { row: row + 2, column: column + 1 },
    ].some(({ row, column }) => isEnemyPiece(row, column, 'knight'))
  ) {
    return true;
  }

  // Bishop or queen
  if (
    [
      { row: 1, column: 1 },
      { row: -1, column: 1 },
      { row: 1, column: -1 },
      { row: -1, column: -1 },
    ].some((direction) =>
      isEnemyPieceInDirection(row, column, 'bishop', direction)
    )
  ) {
    return true;
  }

  // Rook or queen
  if (
    [
      { row: 1, column: 0 },
      { row: -1, column: 0 },
      { row: 0, column: 1 },
      { row: 0, column: -1 },
    ].some((direction) =>
      isEnemyPieceInDirection(row, column, 'rook', direction)
    )
  ) {
    return true;
  }

  return false;
}

function someBishopsOnSameColor(gameState: GameState) {
  const onColor = [false, false];

  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      const square: SquareState = gameState.boardState[row][column];

      if (square.piece === 'bishop') {
        if (onColor[(row + column) % 2]) {
          return true;
        } else {
          onColor[(row + column) % 2] = true;
        }
      }
    }
  }
  return false;
}

export function isDraw(gameState: GameState): string | undefined {
  if (gameState.halfMovesSincePawnAction >= 100) {
    return '50-Move Rule';
  }

  const currentState = stringifyBoardState(gameState.boardState);
  if (gameState.history.filter((state) => state === currentState).length >= 2) {
    return 'Repetition';
  }

  const pieceCounts = countPieces(gameState);
  if (
    !pieceCounts['pawn'] &&
    !pieceCounts['rook'] &&
    !pieceCounts['queen'] &&
    ((pieceCounts['bishop'] ?? 0) + (pieceCounts['knight'] ?? 0) === 1 ||
      (!pieceCounts['knight'] &&
        pieceCounts['bishop'] === 2 &&
        someBishopsOnSameColor(gameState)))
  ) {
    return 'Insulficient Material';
  }

  if (!isCheck(gameState) && !hasLegalMovesLeft(gameState)) {
    return 'Stalemate';
  }
}

export function isCheckmate(gameState: GameState): boolean {
  return isCheck(gameState) && !hasLegalMovesLeft(gameState);
}
