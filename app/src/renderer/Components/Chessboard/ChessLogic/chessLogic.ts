import { GameState, SquarePosition } from './gameState';

export const initialGameState: GameState = {
  boardState: [
    [
      { piece: 'rook', player: 'black' },
      { piece: 'knight', player: 'black' },
      { piece: 'bishop', player: 'black' },
      { piece: 'queen', player: 'black' },
      { piece: 'king', player: 'black' },
      { piece: 'bishop', player: 'black' },
      { piece: 'knight', player: 'black' },
      { piece: 'rook', player: 'black' },
    ],
    [
      { piece: 'pawn', player: 'black' },
      { piece: 'pawn', player: 'black' },
      { piece: 'pawn', player: 'black' },
      { piece: 'pawn', player: 'black' },
      { piece: 'pawn', player: 'black' },
      { piece: 'pawn', player: 'black' },
      { piece: 'pawn', player: 'black' },
      { piece: 'pawn', player: 'black' },
    ],
    [
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
    ],
    [
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
    ],
    [
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
    ],
    [
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
      { piece: 'none' },
    ],
    [
      { piece: 'pawn', player: 'white' },
      { piece: 'pawn', player: 'white' },
      { piece: 'pawn', player: 'white' },
      { piece: 'pawn', player: 'white' },
      { piece: 'pawn', player: 'white' },
      { piece: 'pawn', player: 'white' },
      { piece: 'pawn', player: 'white' },
      { piece: 'pawn', player: 'white' },
    ],
    [
      { piece: 'rook', player: 'white' },
      { piece: 'knight', player: 'white' },
      { piece: 'bishop', player: 'white' },
      { piece: 'queen', player: 'white' },
      { piece: 'king', player: 'white' },
      { piece: 'bishop', player: 'white' },
      { piece: 'knight', player: 'white' },
      { piece: 'rook', player: 'white' },
    ],
  ],
  currentPlayer: 'white',
  castelingPosibilities: [
    { option: 'kingside', player: 'white' },
    { option: 'queenside', player: 'white' },
    { option: 'kingside', player: 'black' },
    { option: 'queenside', player: 'black' },
  ],
  enPassantTargets: [],
  halfMovesSincePawnAction: 0,
  fullMoves: 1,
};

export const isCheckmate = (gameState: GameState): boolean => {
  // TODO: Not implemented yet
  return false;
};

export const isDraw = (gameState: GameState): boolean => {
  // TODO: Not implemented yet
  return false;
};

export const isStalemate = (gameState: GameState): boolean => {
  // TODO: Not implemented yet
  return false;
};

export const possibleTargetSquares = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];

  if (
    !piece ||
    piece.piece === 'none' ||
    piece.player !== gameState.currentPlayer
  ) {
    return [];
  }

  switch (piece.piece) {
    case 'pawn':
      return possibleTargetSquaresOfPawn(gameState, piecePosition);
    case 'knight':
      return possibleTargetSquaresOfKnight(gameState, piecePosition);
    case 'bishop':
      return possibleTargetSquaresOfBishop(gameState, piecePosition);
    case 'rook':
      return possibleTargetSquaresOfRook(gameState, piecePosition);
    case 'queen':
      return possibleTargetSquaresOfQueen(gameState, piecePosition);
    case 'king':
      return possibleTargetSquaresOfKing(gameState, piecePosition);
    default:
      return [];
  }
};

const possibleTargetSquaresOfPawn = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  const possibleTargetSquares: SquarePosition[] = [];

  if (piece.player === 'black') {
    if (
      piecePosition.row === 1 &&
      gameState.boardState[piecePosition.row + 2][piecePosition.column]
        .piece === 'none'
    ) {
      possibleTargetSquares.push({
        row: piecePosition.row + 2,
        column: piecePosition.column,
      });
    }

    if (
      piecePosition.row < 7 &&
      gameState.boardState[piecePosition.row + 1][piecePosition.column]
        .piece === 'none'
    ) {
      possibleTargetSquares.push({
        row: piecePosition.row + 1,
        column: piecePosition.column,
      });
    }

    if (
      piecePosition.row < 7 &&
      piecePosition.column < 7 &&
      gameState.boardState[piecePosition.row + 1][piecePosition.column + 1]
        .piece !== 'none' &&
      gameState.boardState[piecePosition.row + 1][piecePosition.column + 1]
        .player !== piece.player
    ) {
      possibleTargetSquares.push({
        row: piecePosition.row + 1,
        column: piecePosition.column + 1,
      });
    }

    if (
      piecePosition.row < 7 &&
      piecePosition.column > 0 &&
      gameState.boardState[piecePosition.row + 1][piecePosition.column - 1]
        .piece !== 'none' &&
      gameState.boardState[piecePosition.row + 1][piecePosition.column - 1]
        .player !== piece.player
    ) {
      possibleTargetSquares.push({
        row: piecePosition.row + 1,
        column: piecePosition.column - 1,
      });
    }
  } else {
    if (
      piecePosition.row === 6 &&
      gameState.boardState[piecePosition.row - 2][piecePosition.column]
        .piece === 'none'
    ) {
      possibleTargetSquares.push({
        row: piecePosition.row - 2,
        column: piecePosition.column,
      });
    }

    if (
      piecePosition.row > 0 &&
      gameState.boardState[piecePosition.row - 1][piecePosition.column]
        .piece === 'none'
    ) {
      possibleTargetSquares.push({
        row: piecePosition.row - 1,
        column: piecePosition.column,
      });
    }

    if (
      piecePosition.row > 0 &&
      piecePosition.column < 7 &&
      gameState.boardState[piecePosition.row - 1][piecePosition.column + 1]
        .piece !== 'none' &&
      gameState.boardState[piecePosition.row - 1][piecePosition.column + 1]
        .player !== piece.player
    ) {
      possibleTargetSquares.push({
        row: piecePosition.row - 1,
        column: piecePosition.column + 1,
      });
    }

    if (
      piecePosition.row > 0 &&
      piecePosition.column > 0 &&
      gameState.boardState[piecePosition.row - 1][piecePosition.column - 1]
        .piece !== 'none' &&
      gameState.boardState[piecePosition.row - 1][piecePosition.column - 1]
        .player !== piece.player
    ) {
      possibleTargetSquares.push({
        row: piecePosition.row - 1,
        column: piecePosition.column - 1,
      });
    }
  }

  return possibleTargetSquares;
};

const possibleTargetSquaresOfKnight = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  const possibleTargetSquares: SquarePosition[] = [];

  const possibleCoordinates = [
    { row: piecePosition.row - 2, column: piecePosition.column - 1 },
    { row: piecePosition.row - 2, column: piecePosition.column + 1 },
    { row: piecePosition.row - 1, column: piecePosition.column - 2 },
    { row: piecePosition.row - 1, column: piecePosition.column + 2 },
    { row: piecePosition.row + 1, column: piecePosition.column - 2 },
    { row: piecePosition.row + 1, column: piecePosition.column + 2 },
    { row: piecePosition.row + 2, column: piecePosition.column - 1 },
    { row: piecePosition.row + 2, column: piecePosition.column + 1 },
  ];

  possibleCoordinates.forEach((coordinate) => {
    if (
      coordinate.row >= 0 &&
      coordinate.row <= 7 &&
      coordinate.column >= 0 &&
      coordinate.column <= 7 &&
      (gameState.boardState[coordinate.row][coordinate.column].piece ===
        'none' ||
        gameState.boardState[coordinate.row][coordinate.column].player !==
          piece.player)
    ) {
      possibleTargetSquares.push({
        row: coordinate.row,
        column: coordinate.column,
      });
    }
  });

  return possibleTargetSquares;
};

const possibleTargetSquaresOfBishop = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  const possibleTargetSquares: SquarePosition[] = [];

  let row = piecePosition.row;
  let column = piecePosition.column;

  while (row < 7 && column < 7) {
    row++;
    column++;
    if (gameState.boardState[row][column].piece === 'none') {
      possibleTargetSquares.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargetSquares.push({
        row,
        column,
      });
      break;
    } else {
      break;
    }
  }

  row = piecePosition.row;
  column = piecePosition.column;

  while (row < 7 && column > 0) {
    row++;
    column--;

    if (gameState.boardState[row][column].piece === 'none') {
      possibleTargetSquares.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargetSquares.push({
        row,
        column,
      });
      break;
    } else {
      break;
    }
  }

  row = piecePosition.row;
  column = piecePosition.column;

  while (row > 0 && column < 7) {
    row--;
    column++;

    if (gameState.boardState[row][column].piece === 'none') {
      possibleTargetSquares.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargetSquares.push({
        row,
        column,
      });
      break;
    } else {
      break;
    }
  }

  row = piecePosition.row;
  column = piecePosition.column;

  while (row > 0 && column > 0) {
    row--;
    column--;

    if (gameState.boardState[row][column].piece === 'none') {
      possibleTargetSquares.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargetSquares.push({
        row,
        column,
      });
      break;
    } else {
      break;
    }
  }

  return possibleTargetSquares;
};

const possibleTargetSquaresOfRook = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  const possibleTargetSquares: SquarePosition[] = [];

  let row = piecePosition.row;
  let column = piecePosition.column;

  while (row < 7) {
    row++;

    if (gameState.boardState[row][column].piece === 'none') {
      possibleTargetSquares.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargetSquares.push({
        row,
        column,
      });
      break;
    } else {
      break;
    }
  }

  row = piecePosition.row;
  column = piecePosition.column;

  while (row > 0) {
    row--;

    if (gameState.boardState[row][column].piece === 'none') {
      possibleTargetSquares.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargetSquares.push({
        row,
        column,
      });
      break;
    } else {
      break;
    }
  }

  row = piecePosition.row;
  column = piecePosition.column;

  while (column < 7) {
    column++;

    if (gameState.boardState[row][column].piece === 'none') {
      possibleTargetSquares.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargetSquares.push({
        row,
        column,
      });
      break;
    } else {
      break;
    }
  }

  row = piecePosition.row;
  column = piecePosition.column;

  while (column > 0) {
    column--;

    if (gameState.boardState[row][column].piece === 'none') {
      possibleTargetSquares.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargetSquares.push({
        row,
        column,
      });
      break;
    } else {
      break;
    }
  }

  return possibleTargetSquares;
};

const possibleTargetSquaresOfQueen = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const bishopSquares = possibleTargetSquaresOfBishop(gameState, piecePosition);

  const rookSquares = possibleTargetSquaresOfRook(gameState, piecePosition);

  return bishopSquares.concat(rookSquares);
};

const possibleTargetSquaresOfKing = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const possibleTargetSquares: SquarePosition[] = [];

  for (let row = piecePosition.row - 1; row <= piecePosition.row + 1; row++) {
    for (
      let column = piecePosition.column - 1;
      column <= piecePosition.column + 1;
      column += 1
    ) {
      if (row === piecePosition.row && column === piecePosition.column) {
        continue;
      }

      if (row < 0 || row > 7 || column < 0 || column > 7) {
        continue;
      }

      if (
        gameState.boardState[row][column].piece !== 'none' &&
        gameState.boardState[row][column].player === gameState.currentPlayer
      ) {
        continue;
      }

      possibleTargetSquares.push({ row, column });
    }
  }

  return possibleTargetSquares;
};

export const maybeDoPawnPromotion = (
  gameState: GameState,
  targetPosition: SquarePosition
): GameState => {
  if (
    gameState.boardState[targetPosition.row][targetPosition.column].piece ===
    'pawn'
  ) {
    if (
      gameState.boardState[targetPosition.row][targetPosition.column].player ===
      'white'
    ) {
      if (targetPosition.row === 0) {
        gameState.boardState[targetPosition.row][targetPosition.column].piece =
          'queen';
      }
    } else if (targetPosition.row === 7) {
      gameState.boardState[targetPosition.row][targetPosition.column].piece =
        'queen';
    }
  }

  return gameState;
};

export const movePiece = (
  gameState: GameState,
  startPosition: SquarePosition,
  targetPosition: SquarePosition
): GameState => {
  const piece = gameState.boardState[startPosition.row][startPosition.column];

  if (piece.piece === 'none') {
    return gameState;
  }

  if (piece.player !== gameState.currentPlayer) {
    return gameState;
  }

  if (
    gameState.boardState[targetPosition.row][targetPosition.column].player ===
    gameState.currentPlayer
  ) {
    return gameState;
  }

  gameState.boardState[targetPosition.row][targetPosition.column] =
    gameState.boardState[startPosition.row][startPosition.column];

  gameState.boardState[startPosition.row][startPosition.column] = {
    piece: 'none',
  };

  if (piece.piece === 'pawn') {
    maybeDoPawnPromotion(gameState, targetPosition);
  }

  gameState.currentPlayer =
    gameState.currentPlayer === 'white' ? 'black' : 'white';

  return gameState;
};

// Might be helpful
export const isSquareUnderAttack = (
  gameState: GameState,
  squarePosition: SquarePosition
): boolean => {
  // TODO: Not implemented yet
  return false;
};
