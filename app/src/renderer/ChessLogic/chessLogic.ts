/* eslint-disable */
import { MoveInfo, generateAlgebraicNotation } from './algebraicNotation';
import {
  isCheck,
  isCheckmate,
  isFieldUnderSimpleAttackByOpponent,
  isPlayerInCheck,
} from './check';
import {
  GameState,
  Player,
  PromotionPiece,
  SquarePosition,
  SquareState,
} from './gameState';

export function possibleTargetSquares(
  gameState: GameState,
  piecePosition: SquarePosition,
  onlyIfCurrentPlayer: boolean = true
): SquarePosition[] {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];

  if (
    !piece ||
    piece.piece === 'none' ||
    (onlyIfCurrentPlayer && piece.player !== gameState.currentPlayer)
  ) {
    return [];
  }

  let possibleSquares: SquarePosition[] = [];

  switch (piece.piece) {
    case 'pawn':
      possibleSquares = possibleTargetSquaresOfPawn(gameState, piecePosition);
      break;
    case 'knight':
      possibleSquares = possibleTargetSquaresOfKnight(gameState, piecePosition);
      break;
    case 'bishop':
      possibleSquares = possibleTargetSquaresOfBishop(gameState, piecePosition);
      break;
    case 'rook':
      possibleSquares = possibleTargetSquaresOfRook(gameState, piecePosition);
      break;
    case 'queen':
      possibleSquares = possibleTargetSquaresOfQueen(gameState, piecePosition);
      break;
    case 'king':
      possibleSquares = possibleTargetSquaresOfKing(gameState, piecePosition);
      break;
    default:
      possibleSquares = [];
  }

  return possibleSquares.filter((square) => {
    const speculativeGameState = speculativeMovePiece(
      gameState,
      piecePosition,
      square
    );

    const isValid = !isPlayerInCheck(gameState, piece.player);

    revertSpeculativeMove(speculativeGameState);

    return isValid;
  });
}

export const possibleTargetSquaresOfPawn = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  if (piece.piece !== 'pawn') {
    throw new Error('Piece is not a pawn');
  }

  const possibleTargets: SquarePosition[] = [];

  const canTake = (row: number, column: number) => {
    const target = gameState.boardState[row][column];
    return (
      (target.piece !== 'none' && target.player !== piece.player) ||
      (gameState.enPassantTarget?.row === row &&
        gameState.enPassantTarget?.column === column)
    );
  };

  const moveDirection = piece.player === 'black' ? 1 : -1;
  const startRow = piece.player === 'black' ? 1 : 6;

  // Double move from start row
  if (
    piecePosition.row === startRow &&
    gameState.boardState[piecePosition.row + 2 * moveDirection][
      piecePosition.column
    ].piece === 'none' &&
    gameState.boardState[piecePosition.row + moveDirection][
      piecePosition.column
    ].piece === 'none'
  ) {
    possibleTargets.push({
      row: piecePosition.row + 2 * moveDirection,
      column: piecePosition.column,
    });
  }

  const canMoveForward =
    piecePosition.row + moveDirection < 8 &&
    piecePosition.row + moveDirection >= 0;

  // Simple move
  if (
    canMoveForward &&
    gameState.boardState[piecePosition.row + moveDirection][
      piecePosition.column
    ].piece === 'none'
  ) {
    possibleTargets.push({
      row: piecePosition.row + moveDirection,
      column: piecePosition.column,
    });
  }

  // Take right
  if (
    canMoveForward &&
    piecePosition.column < 7 &&
    canTake(piecePosition.row + moveDirection, piecePosition.column + 1)
  ) {
    possibleTargets.push({
      row: piecePosition.row + moveDirection,
      column: piecePosition.column + 1,
    });
  }

  // Take Left
  if (
    canMoveForward &&
    piecePosition.column > 0 &&
    canTake(piecePosition.row + moveDirection, piecePosition.column - 1)
  ) {
    possibleTargets.push({
      row: piecePosition.row + moveDirection,
      column: piecePosition.column - 1,
    });
  }

  return possibleTargets;
};

export const possibleTargetSquaresOfKnight = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  if (piece.piece !== 'knight') {
    throw new Error('Piece is not a knight');
  }

  const possibleTargets: SquarePosition[] = [];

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
      coordinate.row < 8 &&
      coordinate.column >= 0 &&
      coordinate.column < 8
    ) {
      const target = gameState.boardState[coordinate.row][coordinate.column];
      if (target.piece === 'none' || target.player !== piece.player) {
        possibleTargets.push({
          row: coordinate.row,
          column: coordinate.column,
        });
      }
    }
  });

  return possibleTargets;
};

function getTargetSquaresInDirection(
  gameState: GameState,
  player: Player,
  row: number,
  column: number,
  direction: SquarePosition
) {
  const possibleTargets = [];
  const { row: deltaRow, column: deltaColumn } = direction;
  row += deltaRow;
  column += deltaColumn;

  while (row >= 0 && row < 8 && column >= 0 && column < 8) {
    const target = gameState.boardState[row][column];
    if (target.piece === 'none') {
      possibleTargets.push({
        row,
        column,
      });
    } else if (target.player !== player) {
      possibleTargets.push({
        row,
        column,
      });
      break;
    } else {
      break;
    }

    row += deltaRow;
    column += deltaColumn;
  }
  return possibleTargets;
}

function getTargetSquaresInDirections(
  gameState: GameState,
  player: Player,
  piecePosition: SquarePosition,
  directions: SquarePosition[]
) {
  return directions.flatMap((direction) =>
    getTargetSquaresInDirection(
      gameState,
      player,
      piecePosition.row,
      piecePosition.column,
      direction
    )
  );
}

export const possibleTargetSquaresOfBishop = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  if (piece.piece !== 'bishop') {
    throw new Error('Piece is not a bishop');
  }

  return getTargetSquaresInDirections(gameState, piece.player, piecePosition, [
    { row: 1, column: 1 },
    { row: -1, column: 1 },
    { row: 1, column: -1 },
    { row: -1, column: -1 },
  ]);
};

export const possibleTargetSquaresOfRook = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  if (piece.piece !== 'rook') {
    throw new Error('Piece is not a rook');
  }

  return getTargetSquaresInDirections(gameState, piece.player, piecePosition, [
    { row: 1, column: 0 },
    { row: -1, column: 0 },
    { row: 0, column: 1 },
    { row: 0, column: -1 },
  ]);
};

export const possibleTargetSquaresOfQueen = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  if (piece.piece !== 'queen') {
    throw new Error('Piece is not a queen');
  }

  return getTargetSquaresInDirections(gameState, piece.player, piecePosition, [
    { row: 1, column: 1 },
    { row: 0, column: 1 },
    { row: -1, column: 1 },
    { row: 1, column: 0 },
    { row: -1, column: 0 },
    { row: 1, column: -1 },
    { row: 0, column: -1 },
    { row: -1, column: -1 },
  ]);
};

export const possibleTargetSquaresOfKing = (
  gameState: GameState,
  piecePosition: SquarePosition
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  if (piece.piece !== 'king') {
    throw new Error('Piece is not a king');
  }

  const possibleTargets: SquarePosition[] = [];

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

      const target = gameState.boardState[row][column];
      if (target.piece !== 'none' && target.player === piece.player) {
        continue;
      }

      possibleTargets.push({ row, column });
    }
  }

  if (!isCheck(gameState)) {
    gameState.castlingPosibilities.forEach((castlingPosibility) => {
      const isMovableToCastle = (row: number, column: number): boolean =>
        gameState.boardState[row][column].piece === 'none' &&
        !isFieldUnderSimpleAttackByOpponent(
          gameState,
          piece.player,
          row,
          column
        );

      if (castlingPosibility.player === piece.player) {
        if (
          castlingPosibility.option === 'kingside' &&
          isMovableToCastle(piecePosition.row, piecePosition.column + 1) &&
          isMovableToCastle(piecePosition.row, piecePosition.column + 2)
        ) {
          possibleTargets.push({
            row: piecePosition.row,
            column: piecePosition.column + 2,
          });
        }

        if (
          castlingPosibility.option === 'queenside' &&
          isMovableToCastle(piecePosition.row, piecePosition.column - 1) &&
          isMovableToCastle(piecePosition.row, piecePosition.column - 2) &&
          gameState.boardState[piecePosition.row][piecePosition.column - 3]
            .piece === 'none'
        ) {
          possibleTargets.push({
            row: piecePosition.row,
            column: piecePosition.column - 2,
          });
        }
      }
    });
  }

  return possibleTargets;
};

// export const getAllPawnAttackSquares = (
//   gameState: GameState,
//   player: Player,
//   position: SquarePosition
// ): SquarePosition[] => {
//   const possibleTargets: SquarePosition[] = [];

//   if (player === 'white') {
//     if (
//       position.row - 1 >= 0 &&
//       position.column - 1 >= 0 &&
//       gameState.boardState[position.row - 1][position.column - 1].player !==
//         'white'
//     ) {
//       possibleTargets.push({
//         row: position.row - 1,
//         column: position.column - 1,
//       });
//     }

//     if (
//       position.row - 1 >= 0 &&
//       position.column + 1 <= 7 &&
//       gameState.boardState[position.row - 1][position.column + 1].player !==
//         'white'
//     ) {
//       possibleTargets.push({
//         row: position.row - 1,
//         column: position.column + 1,
//       });
//     }

//     return possibleTargets;
//   }

//   if (
//     position.row + 1 <= 7 &&
//     position.column - 1 >= 0 &&
//     gameState.boardState[position.row + 1][position.column - 1].player !==
//       'black'
//   ) {
//     possibleTargets.push({
//       row: position.row + 1,
//       column: position.column - 1,
//     });
//   }

//   if (
//     position.row + 1 <= 7 &&
//     position.column + 1 <= 7 &&
//     gameState.boardState[position.row + 1][position.column + 1].player !==
//       'black'
//   ) {
//     possibleTargets.push({
//       row: position.row + 1,
//       column: position.column + 1,
//     });
//   }

//   return possibleTargets;
// };

export const cloneGameState = (gameState: GameState): GameState => {
  const {
    boardState,
    castlingPosibilities,
    squaresAttackedByBlack,
    squaresAttackedByWhite,
    history,
    madeMoves,
    ...rest
  } = gameState;

  return {
    boardState: boardState.map((row) => [...row]),
    castlingPosibilities: [...castlingPosibilities],
    history: [...history],
    madeMoves: [...madeMoves],
    ...rest,
  };
};

export type PromotionOptions = {
  knight: GameState;
  bishop: GameState;
  rook: GameState;
  queen: GameState;
};

export type NextGameState =
  | {
      type: 'no promotion';
      gameState: GameState;
    }
  | ({
      type: 'promotion';
    } & PromotionOptions);

export function stringifyBoardState(boardState: SquareState[][]) {
  const squares: string[] = [];
  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      const square = boardState[row][column];
      squares.push(
        square.piece === 'none' ? '-' : square.piece + square.player
      );
    }
  }
  return squares.join('');
}

export const movePiece = (
  currentGameState: GameState,
  startPosition: SquarePosition,
  targetPosition: SquarePosition,
  keepHistory: boolean = true
): NextGameState => {
  const gameState = cloneGameState(currentGameState);

  const piece = gameState.boardState[startPosition.row][startPosition.column];

  // Abort for invalid moves
  if (piece.piece === 'none' || piece.player !== gameState.currentPlayer) {
    throw new Error('Invalid move');
  }

  const targetPiece =
    gameState.boardState[targetPosition.row][targetPosition.column];
  if (
    targetPiece.piece !== 'none' &&
    targetPiece.player === gameState.currentPlayer
  ) {
    throw new Error('Invalid move');
  }

  const moveInfo: MoveInfo = {
    oldGameState: currentGameState,
    startPosition,
    piece: piece.piece,
    targetPosition,
    tookPiece: targetPiece.piece !== 'none',
    isCheck: false,
    isCheckmate: false,
  };

  // Update history for repetition
  if (keepHistory) {
    gameState.history.push(stringifyBoardState(gameState.boardState));
  }

  // Update current player
  gameState.currentPlayer =
    gameState.currentPlayer === 'white' ? 'black' : 'white';

  // Update move count
  if (piece.player === 'black') {
    gameState.fullMoves += 1;
  }

  // Update half move count
  if (piece.piece === 'pawn' || targetPiece.piece !== 'none') {
    gameState.halfMovesSincePawnAction = 0;
  } else {
    gameState.halfMovesSincePawnAction += 1;
  }

  // Remove castling possibilities
  if (piece.piece === 'king') {
    gameState.castlingPosibilities = gameState.castlingPosibilities.filter(
      (castlingPosibility) => castlingPosibility.player !== piece.player
    );
  } else if (piece.piece === 'rook') {
    const castleSide =
      startPosition.column === 0
        ? 'queenside'
        : startPosition.column === 7
        ? 'kingside'
        : undefined;

    if (castleSide) {
      gameState.castlingPosibilities = gameState.castlingPosibilities.filter(
        (castlingPosibility) => {
          return (
            castlingPosibility.player !== piece.player ||
            castlingPosibility.option !== castleSide
          );
        }
      );
    }
  } else if (
    targetPiece.piece === 'rook' &&
    targetPosition.row === (targetPiece.player === 'black' ? 0 : 7)
  ) {
    const castleSide =
      targetPosition.column === 0
        ? 'queenside'
        : targetPosition.column === 7
        ? 'kingside'
        : undefined;

    if (castleSide) {
      gameState.castlingPosibilities = gameState.castlingPosibilities.filter(
        (castlingPosibility) => {
          return (
            castlingPosibility.player !== targetPiece.player ||
            castlingPosibility.option !== castleSide
          );
        }
      );
    }
  }

  // Perform move
  gameState.boardState[targetPosition.row][targetPosition.column] = piece;
  gameState.boardState[startPosition.row][startPosition.column] = {
    piece: 'none',
    player: undefined,
  };

  // Handle En Passant
  if (piece.piece === 'pawn') {
    // Remove pawn when En Passant
    if (
      gameState.enPassantTarget &&
      targetPosition.row === gameState.enPassantTarget.row &&
      targetPosition.column === gameState.enPassantTarget.column
    ) {
      moveInfo.tookPiece = true;
      if (targetPosition.row === 2) {
        gameState.boardState[3][gameState.enPassantTarget.column] = {
          piece: 'none',
          player: undefined,
        };
      } else if (targetPosition.row === 5) {
        gameState.boardState[4][gameState.enPassantTarget.column] = {
          piece: 'none',
          player: undefined,
        };
      }
    }

    // Update En Passant target
    gameState.enPassantTarget = null;
    if (startPosition.row === 1 && targetPosition.row === 3) {
      gameState.enPassantTarget = {
        row: 2,
        column: startPosition.column,
      };
    } else if (startPosition.row === 6 && targetPosition.row === 4) {
      gameState.enPassantTarget = {
        row: 5,
        column: startPosition.column,
      };
    }
  } else {
    gameState.enPassantTarget = null;
  }

  // Castling
  if (
    piece.piece === 'king' &&
    startPosition.column === 4 &&
    targetPosition.column === 2
  ) {
    moveInfo.castle = 'queenside';

    gameState.boardState[targetPosition.row][3] =
      gameState.boardState[targetPosition.row][0];

    gameState.boardState[targetPosition.row][0] = {
      piece: 'none',
      player: undefined,
    };
  } else if (
    piece.piece === 'king' &&
    startPosition.column === 4 &&
    targetPosition.column === 6
  ) {
    moveInfo.castle = 'kingside';

    gameState.boardState[targetPosition.row][5] =
      gameState.boardState[targetPosition.row][7];

    gameState.boardState[targetPosition.row][7] = {
      piece: 'none',
      player: undefined,
    };
  }

  // Method to update move history
  const addMove = (gameState: GameState, promotionPiece?: PromotionPiece) => {
    if (keepHistory) {
      gameState.madeMoves.push(
        generateAlgebraicNotation({
          ...moveInfo,
          promoteTo: promotionPiece,
          isCheck: isCheck(gameState),
          isCheckmate: isCheckmate(gameState),
        })
      );
    }
  };

  // Promotion
  if (
    piece.piece === 'pawn' &&
    ((piece.player === 'white' && targetPosition.row === 0) ||
      (piece.player === 'black' && targetPosition.row === 7))
  ) {
    const promoteTo = (promotionPiece: PromotionPiece) => {
      const clonedGameState = cloneGameState(gameState);
      clonedGameState.boardState[targetPosition.row][targetPosition.column] = {
        piece: promotionPiece,
        player: piece.player,
      };

      addMove(clonedGameState, promotionPiece);
      return clonedGameState;
    };

    return {
      type: 'promotion',
      knight: promoteTo('knight'),
      bishop: promoteTo('bishop'),
      rook: promoteTo('rook'),
      queen: promoteTo('queen'),
    };
  }

  addMove(gameState);
  return {
    type: 'no promotion',
    gameState,
  };
};

export type SpeculativeGameState = {
  gameState: GameState;
  oldState: { position: SquarePosition; piece: SquareState }[];
};

// This changes the game state in place and it thus has to be reset later
const speculativeMovePiece = (
  gameState: GameState,
  startPosition: SquarePosition,
  targetPosition: SquarePosition
): SpeculativeGameState => {
  const piece = gameState.boardState[startPosition.row][startPosition.column];

  // Abort for invalid moves
  if (piece.piece === 'none' || piece.player !== gameState.currentPlayer) {
    throw new Error('Invalid move');
  }

  const targetPiece =
    gameState.boardState[targetPosition.row][targetPosition.column];
  if (
    targetPiece.piece !== 'none' &&
    targetPiece.player === gameState.currentPlayer
  ) {
    throw new Error('Invalid move');
  }

  // Perform move
  gameState.boardState[targetPosition.row][targetPosition.column] = piece;
  gameState.boardState[startPosition.row][startPosition.column] = {
    piece: 'none',
    player: undefined,
  };
  const oldState = [
    { position: startPosition, piece: piece },
    { position: targetPosition, piece: targetPiece },
  ];

  // Handle En Passant
  if (piece.piece === 'pawn') {
    // Remove pawn when En Passant
    if (
      gameState.enPassantTarget &&
      targetPosition.row === gameState.enPassantTarget.row &&
      targetPosition.column === gameState.enPassantTarget.column
    ) {
      if (targetPosition.row === 2) {
        oldState.push({
          position: {
            row: 3,
            column: gameState.enPassantTarget.column,
          },
          piece: gameState.boardState[3][gameState.enPassantTarget.column],
        });
        gameState.boardState[3][gameState.enPassantTarget.column] = {
          piece: 'none',
          player: undefined,
        };
      } else if (targetPosition.row === 5) {
        oldState.push({
          position: {
            row: 4,
            column: gameState.enPassantTarget.column,
          },
          piece: gameState.boardState[4][gameState.enPassantTarget.column],
        });
        gameState.boardState[4][gameState.enPassantTarget.column] = {
          piece: 'none',
          player: undefined,
        };
      }
    }
  }

  // Castling
  if (
    piece.piece === 'king' &&
    startPosition.column === 4 &&
    targetPosition.column === 2
  ) {
    oldState.push({
      position: {
        row: targetPosition.row,
        column: 3,
      },
      piece: gameState.boardState[targetPosition.row][3],
    });
    gameState.boardState[targetPosition.row][3] =
      gameState.boardState[targetPosition.row][0];

    oldState.push({
      position: {
        row: targetPosition.row,
        column: 0,
      },
      piece: gameState.boardState[targetPosition.row][0],
    });
    gameState.boardState[targetPosition.row][0] = {
      piece: 'none',
      player: undefined,
    };
  } else if (
    piece.piece === 'king' &&
    startPosition.column === 4 &&
    targetPosition.column === 6
  ) {
    oldState.push({
      position: {
        row: targetPosition.row,
        column: 5,
      },
      piece: gameState.boardState[targetPosition.row][5],
    });
    gameState.boardState[targetPosition.row][5] =
      gameState.boardState[targetPosition.row][7];

    oldState.push({
      position: {
        row: targetPosition.row,
        column: 7,
      },
      piece: gameState.boardState[targetPosition.row][7],
    });
    gameState.boardState[targetPosition.row][7] = {
      piece: 'none',
      player: undefined,
    };
  }

  return {
    gameState,
    oldState,
  };
};

function revertSpeculativeMove(speculativeGameState: SpeculativeGameState) {
  const { gameState, oldState } = speculativeGameState;
  for (let i = 0; i < oldState.length; i++) {
    const old = oldState[i];
    gameState.boardState[old.position.row][old.position.column] = old.piece;
  }
  return gameState;
}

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
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
    ],
    [
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
    ],
    [
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
    ],
    [
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
      { piece: 'none', player: undefined },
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
  castlingPosibilities: [
    { option: 'kingside', player: 'white' },
    { option: 'queenside', player: 'white' },
    { option: 'kingside', player: 'black' },
    { option: 'queenside', player: 'black' },
  ],
  enPassantTarget: null,
  halfMovesSincePawnAction: 0,
  fullMoves: 1,
  history: [],
  madeMoves: [],
};
