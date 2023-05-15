//eslint-disable
import { possibleTargetSquares } from './chessLogic';
import {
  CastlingOption,
  GameState,
  Piece,
  PromotionPiece,
  SquarePosition,
} from './gameState';

const notationViewPieces = {
  pawn: '',
  knight: 'N',
  bishop: 'B',
  rook: 'R',
  queen: 'Q',
  king: 'K',
};

const numberToColumn: { [key: number]: string } = {
  0: 'a',
  1: 'b',
  2: 'c',
  3: 'd',
  4: 'e',
  5: 'f',
  6: 'g',
  7: 'h',
};

const numberToRow: { [key: number]: string } = {
  0: '8',
  1: '7',
  2: '6',
  3: '5',
  4: '4',
  5: '3',
  6: '2',
  7: '1',
};

export type MoveInfo = {
  oldGameState: GameState;
  startPosition: SquarePosition;
  piece: Piece;
  targetPosition: SquarePosition;
  targetPiece: NoPiece | Piece;
  castle?: CastlingOption;
  promoteTo?: PromotionPiece;
  isCheck: boolean;
  isCheckmate: boolean;
};

export const generateAlgebraicNotation = ({
  oldGameState,
  startPosition,
  piece,
  targetPosition,
  targetPiece,
  castle,
  promoteTo,
  isCheck,
  isCheckmate,
}: MoveInfo): string => {
  // castling
  if (castle) {
    return castle === 'kingside' ? 'O-O' : 'O-O-O';
  }

  let move = notationViewPieces[piece];

  // check if multiple pieces of same type can move to target square
  if (
    piece === 'pawn' ||
    piece === 'knight' ||
    piece === 'rook' ||
    piece === 'queen'
  ) {
    // get positions of pieces of same type
    const piecePositions: SquarePosition[] = [];

    for (let row = 0; row < 8; row++) {
      for (let column = 0; column < 8; column++) {
        if (
          oldGameState.boardState[row][column].piece === piece &&
          oldGameState.boardState[row][column].player ===
            oldGameState.currentPlayer &&
          !(row === startPosition.row && column === startPosition.column)
        ) {
          piecePositions.push({ row, column });
        }
      }
    }

    // check if any of the pieces can move to target square
    const piecePositionsWithSameTarget = piecePositions.filter((position) => {
      return possibleTargetSquares(oldGameState, position).some(
        (square) =>
          square.row === targetPosition.row &&
          square.column === targetPosition.column
      );
    });

    if (piecePositionsWithSameTarget.length > 0) {
      if (
        piecePositionsWithSameTarget.some(
          (position) => position.column === startPosition.column
        )
      ) {
        move += numberToRow[startPosition.row];
      }

      if (
        piecePositionsWithSameTarget.some(
          (position) => position.row === startPosition.row
        )
      ) {
        move += numberToColumn[startPosition.column];
      }
    }
  }

  if (targetPiece !== 'none') {
    move += 'x';
  }
  move += numberToColumn[targetPosition.column] ?? '';
  move += numberToRow[targetPosition.row] ?? '';

  if (promoteTo) {
    move += `=${notationViewPieces[promoteTo]}`;
  }

  if (isCheck) {
    move += '+';
  }
  if (isCheckmate) {
    move += '#';
  }

  return move;
};
