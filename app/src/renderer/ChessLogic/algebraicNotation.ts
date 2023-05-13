//eslint-disable
import { GameState, Piece, SquarePosition } from './gameState';
import { isCheck, isCheckmate } from './check';
import {
  cloneGameState,
  getAllAttackedSquares,
  possibleTargetSquares,
} from './chessLogic';

const notationViewPieces = {
  pawn: '',
  knight: 'N',
  bishop: 'B',
  rook: 'R',
  queen: 'Q',
  king: 'K',
};

const numberToColumn = {
  0: 'a',
  1: 'b',
  2: 'c',
  3: 'd',
  4: 'e',
  5: 'f',
  6: 'g',
  7: 'h',
};

const numberToRow = {
  0: '8',
  1: '7',
  2: '6',
  3: '5',
  4: '4',
  5: '3',
  6: '2',
  7: '1',
};

const rowToNumber = {
  8: 0,
  7: 1,
  6: 2,
  5: 3,
  4: 4,
  3: 5,
  2: 6,
  1: 7,
};

const columnToNumber = {
  a: 0,
  b: 1,
  c: 2,
  d: 3,
  e: 4,
  f: 5,
  g: 6,
  h: 7,
};

const makeMove = (
  gameState: GameState,
  startPosition: SquarePosition,
  targetPosition: SquarePosition,
  piece?: Piece
): GameState => {
  if (piece === undefined) {
    gameState.boardState[targetPosition.row][targetPosition.column] =
      gameState.boardState[startPosition.row][startPosition.column];
  } else if (piece !== undefined) {
    gameState.boardState[targetPosition.row][targetPosition.column] = {
      piece,
      player: gameState.currentPlayer,
    };
    return gameState;
  }
  gameState.boardState[startPosition.row][startPosition.column] = {
    piece: 'none',
  };

  return gameState;
};

const addCheckOrCheckmate = (
  gameState: GameState,
  selectedSquare: SquarePosition,
  targetSquare: SquarePosition,
  madeMove: string,
  piece?: Piece
): string => {
  const clonedGameState = makeMove(
    cloneGameState(gameState),
    selectedSquare,
    targetSquare,
    piece
  );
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
  return madeMove;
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
    piece.piece === 'rook' ||
    piece.piece === 'queen'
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
        madeMove += numberToRow[selectedSquare.row];
      } else if (
        piecePositionsWithSameTarget.some(
          (position) => position.row === selectedSquare.row
        )
      ) {
        madeMove += numberToColumn[selectedSquare.column];
      } else {
        madeMove += numberToColumn[selectedSquare.column];
        madeMove += numberToRow[selectedSquare.row];
      }
    }
  }

  if (
    gameState.boardState[targetSquare.row][targetSquare.column].piece !== 'none'
  ) {
    madeMove += 'x';
  }
  madeMove += numberToColumn[targetSquare.column];
  madeMove += numberToRow[targetSquare.row];

  gameState.madeMoves.push(
    addCheckOrCheckmate(gameState, selectedSquare, targetSquare, madeMove)
  );
};

export const promoteMadeMove = (gameState: GameState, piece: Piece) => {
  let lastMove = gameState.madeMoves[gameState.madeMoves.length - 1];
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
  const selectedSquare: SquarePosition =
    lastMove.length === 2
      ? {
          row: rowToNumber[lastMove[1]],
          column: columnToNumber[lastMove[0]],
        }
      : {
          row: rowToNumber[lastMove[2]],
          column: columnToNumber[lastMove[1]],
        };
  const targetSquare = selectedSquare;
  lastMove += `=${notationViewPieces[piece]}`;
  gameState.madeMoves[gameState.madeMoves.length - 1] = addCheckOrCheckmate(
    gameState,
    selectedSquare,
    targetSquare,
    lastMove,
    piece
  );
};
