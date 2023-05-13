//eslint-disable
import { isCheck, isCheckmate } from './check';
import {
  cloneGameState,
  getAllAttackedSquares,
  possibleTargetSquares,
} from './chessLogic';
import { GameState, SquarePosition } from './gameState';

export const notationViewPieces = {
  pawn: '',
  knight: 'N',
  bishop: 'B',
  rook: 'R',
  queen: 'Q',
  king: 'K',
};

export const columnNotation = {
  0: 'a',
  1: 'b',
  2: 'c',
  3: 'd',
  4: 'e',
  5: 'f',
  6: 'g',
  7: 'h',
};

export const rowNotation = {
  0: '8',
  1: '7',
  2: '6',
  3: '5',
  4: '4',
  5: '3',
  6: '2',
  7: '1',
};

const makeMove = (
  gameState: GameState,
  startPosition: SquarePosition,
  targetPosition: SquarePosition
): GameState => {
  gameState.boardState[targetPosition.row][targetPosition.column] =
    gameState.boardState[startPosition.row][startPosition.column];
  gameState.boardState[startPosition.row][startPosition.column] = {
    piece: 'none',
  };

  return gameState;
};

export const addMadeMove = (
  gameState: GameState,
  selectedSquare: SquarePosition,
  targetSquare: SquarePosition
) => {
  let madeMove = '';
  const piece = gameState.boardState[selectedSquare.row][selectedSquare.column];

  // castling
  if (
    piece.piece === 'king' &&
    Math.abs(selectedSquare.column - targetSquare.column) === 2
  ) {
    madeMove += targetSquare.column === 6 ? 'O-O' : 'O-O-O';
    gameState.madeMoves.push(madeMove);
    return;
  }
  madeMove += notationViewPieces[piece.piece];

  // check if multiple pieces of same type can move to target square
  if (
    piece.piece === 'pawn' ||
    piece.piece === 'knight' ||
    piece.piece === 'rook'
  ) {
    // get positions of pieces of same type
    const piecePositions: SquarePosition[] = [];

    for (let row = 0; row < 8; row++) {
      for (let column = 0; column < 8; column++) {
        if (
          gameState.boardState[row][column].piece === piece.piece &&
          gameState.boardState[row][column].player ===
            gameState.currentPlayer &&
          !(row === selectedSquare.row && column === selectedSquare.column)
        ) {
          piecePositions.push({ row, column });
        }
      }
    }

    // check if any of the pieces can move to target square
    const piecePositionsWithSameTarget = piecePositions.filter((position) => {
      return possibleTargetSquares(gameState, position).some(
        (square) =>
          square.row === targetSquare.row &&
          square.column === targetSquare.column
      );
    });

    if (piecePositionsWithSameTarget.length > 0) {
      if (
        piecePositionsWithSameTarget.some(
          (position) => position.column === selectedSquare.column
        )
      ) {
        madeMove += rowNotation[selectedSquare.row];
      } else if (
        piecePositionsWithSameTarget.some(
          (position) => position.row === selectedSquare.row
        )
      ) {
        madeMove += columnNotation[selectedSquare.column];
      } else {
        madeMove += columnNotation[selectedSquare.column];
        madeMove += rowNotation[selectedSquare.row];
      }
    }
  }

  if (
    gameState.boardState[targetSquare.row][targetSquare.column].piece !== 'none'
  ) {
    madeMove += 'x';
  }
  madeMove += columnNotation[targetSquare.column];
  madeMove += rowNotation[targetSquare.row];

  const clonedGameState = cloneGameState(gameState);
  makeMove(clonedGameState, selectedSquare, targetSquare);
  clonedGameState.squaresAttackedByWhite = getAllAttackedSquares(
    clonedGameState,
    'white'
  );
  clonedGameState.squaresAttackedByBlack = getAllAttackedSquares(
    clonedGameState,
    'black'
  );
  clonedGameState.currentPlayer =
    clonedGameState.currentPlayer === 'white' ? 'black' : 'white';
  if (isCheck(clonedGameState)) {
    madeMove += '+';
  } else if (isCheckmate(clonedGameState)) {
    madeMove += '#';
  }
  gameState.madeMoves.push(madeMove);
};

export const promoteMadeMove = (gameState: GameState, piece: string) => {
  const lastMove = gameState.madeMoves[gameState.madeMoves.length - 1];
  if (
    lastMove[lastMove.length - 1] === '+' ||
    lastMove[lastMove.length - 1] === '#'
  ) {
    gameState.madeMoves[gameState.madeMoves.length - 1] = `${lastMove.substring(
      0,
      lastMove.length - 1
    )}=${notationViewPieces[piece]}+`;
    return;
  }
  gameState.madeMoves[
    gameState.madeMoves.length - 1
  ] = `${lastMove}=${notationViewPieces[piece]}`;
};
