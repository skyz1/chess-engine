/* eslint-disable */
import { getAllAttackedSquares, possibleTargetSquares } from './chessLogic';
import { GameState, Piece, Player, SquarePosition, SquareState } from './gameState';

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
  return isPlayerInCheck(gameState, gameState.currentPlayer);
}

export function isPlayerInCheck(gameState: GameState, player: Player): boolean {
  const { row, column } = getKingPosition(gameState, player);
  return isFieldUnderSimpleAttackByOpponent(gameState, player, row, column);
}

export function isFieldUnderSimpleAttackByOpponent(gameState: GameState, player: Player, row: number, column: number): boolean {
  const enemy = player === "black" ? "white" : "black";
  
  function isEnemyPiece(row: number, column: number, piece: Piece, checkIndex: boolean = false) {
    if (!checkIndex && (row < 0 || row >= 8 || column < 0 || column >= 8)) {
      return false;
    }
    const target = gameState.boardState[row][column];
    return target.piece === piece && target.player === enemy;
  }
  
  // Checks for piece or queen
  function isEnemyPieceInDirection(row: number, column: number, piece: Piece, direction: SquarePosition) {
    const { row: deltaRow, column: deltaColumn } = direction;
    row += deltaRow;
    column += deltaColumn;
  
    while (row >= 0 && row < 7 && column >= 0 && column < 7) {
      const target = gameState.boardState[row][column];
      if (target.piece !== 'none') {
        return (target.piece === piece || target.piece === "queen") && target.player === enemy;
      }
      
      row += deltaRow;
      column += deltaColumn;
    }
    return false;
  }

  // Pawn
  const direction = player === "white" ? -1 : 1;
  if (
    (row > 1 && isEnemyPiece(row - 1, column + direction, "pawn")) ||
    (row < 7 && isEnemyPiece(row + 1, column + direction, "pawn"))
  ) {
    return true;
  }

  // King
  if ([
    { row: row + 1, column: column + 1 },
    { row: row, column: column + 1 },
    { row: row - 1, column: column + 1 },
    { row: row + 1, column: column },
    { row: row - 1, column: column },
    { row: row + 1, column: column - 1 },
    { row: row, column: column - 1 },
    { row: row - 1, column: column - 1 },
  ].some(({row, column}) => isEnemyPiece(row, column, "king"))) {
    return true;
  }

  // Knight
  if ([
    { row: row - 2, column: column - 1 },
    { row: row - 2, column: column + 1 },
    { row: row - 1, column: column - 2 },
    { row: row - 1, column: column + 2 },
    { row: row + 1, column: column - 2 },
    { row: row + 1, column: column + 2 },
    { row: row + 2, column: column - 1 },
    { row: row + 2, column: column + 1 },
  ].some(({row, column}) => isEnemyPiece(row, column, "knight"))) {
    return true;
  }

  // Bishop or queen
  if ([
    { row: 1, column: 1 },
    { row: -1, column: 1 },
    { row: 1, column: -1 },
    { row: -1, column: -1 },
  ].some((direction) => isEnemyPieceInDirection(row, column, "bishop", direction))) {
    return true;
  }

  // Rook or queen
  if ([
    { row: 1, column: 0 },
    { row: -1, column: 0 },
    { row: 0, column: 1 },
    { row: 0, column: -1 },
  ].some((direction) => isEnemyPieceInDirection(row, column, "rook", direction))) {
    return true;
  }

  return false;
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
  const attackedSquares = getAllAttackedSquares(
    gameState,
    gameState.currentPlayer === 'white' ? 'black' : 'white'
  );
  return attackedSquares.some(
    (attackedSquare) =>
      attackedSquare.row === squarePosition.row &&
      attackedSquare.column === squarePosition.column
  );
};
