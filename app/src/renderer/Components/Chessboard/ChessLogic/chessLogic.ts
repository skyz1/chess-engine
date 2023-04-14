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
  // TODO: Not implemented yet
  return [];
};

const possibleTargetSquaresOfKnight = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  // TODO: Not implemented yet
  return [];
};

const possibleTargetSquaresOfBishop = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  // TODO: Not implemented yet
  return [];
};

const possibleTargetSquaresOfRook = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  // TODO: Not implemented yet
  return [];
};

const possibleTargetSquaresOfQueen = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  // TODO: Not implemented yet
  return [];
};

const possibleTargetSquaresOfKing = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  // TODO: Not implemented yet
  return [];
};

export const movePiece = (
  gameState: GameState,
  startPosition: SquarePosition,
  targetPosition: SquarePosition
): GameState => {
  // TODO: Not implemented yet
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
