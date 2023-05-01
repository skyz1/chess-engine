/* eslint-disable */
import { isCheck, isCheckForPlayer } from './check';
import { GameState, Player, PromotionPiece, SquarePosition } from './gameState';

export const getKingPosition = (gameState: GameState): SquarePosition => {
  const kingPosition = gameState.boardState
    .map((row, rowIndex) =>
      row.map((square, columnIndex) => {
        if (
          square.piece === 'king' &&
          square.player === gameState.currentPlayer
        ) {
          return { row: rowIndex, column: columnIndex };
        }
        return null;
      })
    )
    .flat()
    .filter((square) => square !== null)[0] as SquarePosition;

  return kingPosition;
};

export const possibleTargetSquares = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];

  if (
    !piece ||
    piece.piece === 'none' ||
    piece.player !== gameState.currentPlayer
  ) {
    return [];
  }

  let possibleSquares: SquarePosition[] = [];

  switch (piece.piece) {
    case 'pawn':
      possibleSquares = possibleTargetSquaresOfPawn(
        gameState,
        piecePosition,
        attackTargetCheck
      );
      break;
    case 'knight':
      possibleSquares = possibleTargetSquaresOfKnight(
        gameState,
        piecePosition,
        attackTargetCheck
      );
      break;
    case 'bishop':
      possibleSquares = possibleTargetSquaresOfBishop(
        gameState,
        piecePosition,
        attackTargetCheck
      );
      break;
    case 'rook':
      possibleSquares = possibleTargetSquaresOfRook(
        gameState,
        piecePosition,
        attackTargetCheck
      );
      break;
    case 'queen':
      possibleSquares = possibleTargetSquaresOfQueen(
        gameState,
        piecePosition,
        attackTargetCheck
      );
      break;
    case 'king':
      possibleSquares = possibleTargetSquaresOfKing(
        gameState,
        piecePosition,
        attackTargetCheck
      );
      break;
    default:
      possibleSquares = [];
  }

  if (!attackTargetCheck) {
    let filteredSquares: SquarePosition[] = possibleSquares.filter((square) => {
      const newGameState: NextGameState = movePiece(
        gameState,
        piecePosition,
        square
      );

      if (newGameState.type !== 'promotion') {
        return !isCheckForPlayer(
          newGameState.gameState,
          gameState.currentPlayer
        );
      }

      // almost never happens
      return (
        !isCheckForPlayer(newGameState.queen, gameState.currentPlayer) ||
        !isCheckForPlayer(newGameState.knight, gameState.currentPlayer)
      );
    });

    return filteredSquares;
  }

  return possibleSquares;
};

export const possibleTargetSquaresOfPawn = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  const possibleTargets: SquarePosition[] = [];

  if (piece.player === 'black') {
    if (
      piecePosition.row === 1 &&
      gameState.boardState[piecePosition.row + 2][piecePosition.column]
        .piece === 'none' &&
      gameState.boardState[piecePosition.row + 1][piecePosition.column]
        .piece === 'none' &&
      !attackTargetCheck
    ) {
      possibleTargets.push({
        row: piecePosition.row + 2,
        column: piecePosition.column,
      });
    }

    if (
      piecePosition.row < 7 &&
      gameState.boardState[piecePosition.row + 1][piecePosition.column]
        .piece === 'none' &&
      !attackTargetCheck
    ) {
      possibleTargets.push({
        row: piecePosition.row + 1,
        column: piecePosition.column,
      });
    }

    if (
      piecePosition.row < 7 &&
      piecePosition.column < 7 &&
      ((gameState.boardState[piecePosition.row + 1][piecePosition.column + 1]
        .piece !== 'none' &&
        gameState.boardState[piecePosition.row + 1][piecePosition.column + 1]
          .player !== piece.player) ||
        (gameState.enPassantTarget?.row === piecePosition.row + 1 &&
          gameState.enPassantTarget?.column === piecePosition.column + 1) ||
        attackTargetCheck)
    ) {
      possibleTargets.push({
        row: piecePosition.row + 1,
        column: piecePosition.column + 1,
      });
    }

    if (
      piecePosition.row < 7 &&
      piecePosition.column > 0 &&
      ((gameState.boardState[piecePosition.row + 1][piecePosition.column - 1]
        .piece !== 'none' &&
        gameState.boardState[piecePosition.row + 1][piecePosition.column - 1]
          .player !== piece.player) ||
        (gameState.enPassantTarget?.row === piecePosition.row + 1 &&
          gameState.enPassantTarget?.column === piecePosition.column - 1) ||
        attackTargetCheck)
    ) {
      possibleTargets.push({
        row: piecePosition.row + 1,
        column: piecePosition.column - 1,
      });
    }
  } else {
    if (
      piecePosition.row === 6 &&
      gameState.boardState[piecePosition.row - 2][piecePosition.column]
        .piece === 'none' &&
      gameState.boardState[piecePosition.row - 1][piecePosition.column]
        .piece === 'none' &&
      !attackTargetCheck
    ) {
      possibleTargets.push({
        row: piecePosition.row - 2,
        column: piecePosition.column,
      });
    }

    if (
      piecePosition.row > 0 &&
      gameState.boardState[piecePosition.row - 1][piecePosition.column]
        .piece === 'none' &&
      !attackTargetCheck
    ) {
      possibleTargets.push({
        row: piecePosition.row - 1,
        column: piecePosition.column,
      });
    }

    if (
      piecePosition.row > 0 &&
      piecePosition.column < 7 &&
      ((gameState.boardState[piecePosition.row - 1][piecePosition.column + 1]
        .piece !== 'none' &&
        gameState.boardState[piecePosition.row - 1][piecePosition.column + 1]
          .player !== piece.player) ||
        (gameState.enPassantTarget?.row === piecePosition.row - 1 &&
          gameState.enPassantTarget?.column === piecePosition.column + 1) ||
        attackTargetCheck)
    ) {
      possibleTargets.push({
        row: piecePosition.row - 1,
        column: piecePosition.column + 1,
      });
    }

    if (
      piecePosition.row > 0 &&
      piecePosition.column > 0 &&
      ((gameState.boardState[piecePosition.row - 1][piecePosition.column - 1]
        .piece !== 'none' &&
        gameState.boardState[piecePosition.row - 1][piecePosition.column - 1]
          .player !== piece.player) ||
        (gameState.enPassantTarget?.row === piecePosition.row - 1 &&
          gameState.enPassantTarget?.column === piecePosition.column - 1) ||
        attackTargetCheck)
    ) {
      possibleTargets.push({
        row: piecePosition.row - 1,
        column: piecePosition.column - 1,
      });
    }
  }

  return possibleTargets;
};

export const possibleTargetSquaresOfKnight = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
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
      coordinate.row <= 7 &&
      coordinate.column >= 0 &&
      coordinate.column <= 7 &&
      (gameState.boardState[coordinate.row][coordinate.column].piece ===
        'none' ||
        gameState.boardState[coordinate.row][coordinate.column].player !==
          piece.player ||
        attackTargetCheck)
    ) {
      possibleTargets.push({
        row: coordinate.row,
        column: coordinate.column,
      });
    }
  });

  return possibleTargets;
};

export const possibleTargetSquaresOfBishop = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  const possibleTargets: SquarePosition[] = [];

  let { row } = piecePosition;
  let { column } = piecePosition;

  while (row < 7 && column < 7) {
    row++;
    column++;
    if (gameState.boardState[row][column].piece === 'none') {
      possibleTargets.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargets.push({
        row,
        column,
      });
      if (gameState.boardState[row][column].piece !== 'king') break;
    } else if (
      gameState.boardState[row][column].player === piece.player &&
      attackTargetCheck
    ) {
      possibleTargets.push({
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
      possibleTargets.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargets.push({
        row,
        column,
      });
      if (gameState.boardState[row][column].piece !== 'king') break;
    } else if (
      gameState.boardState[row][column].player === piece.player &&
      attackTargetCheck
    ) {
      possibleTargets.push({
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
      possibleTargets.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargets.push({
        row,
        column,
      });
      if (gameState.boardState[row][column].piece !== 'king') break;
    } else if (
      gameState.boardState[row][column].player === piece.player &&
      attackTargetCheck
    ) {
      possibleTargets.push({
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
      possibleTargets.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargets.push({
        row,
        column,
      });
      break;
    } else if (
      gameState.boardState[row][column].player === piece.player &&
      attackTargetCheck
    ) {
      possibleTargets.push({
        row,
        column,
      });
      break;
    } else {
      break;
    }
  }

  return possibleTargets;
};

export const possibleTargetSquaresOfRook = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  const possibleTargets: SquarePosition[] = [];

  let { row } = piecePosition;
  let { column } = piecePosition;

  while (row < 7) {
    row++;

    if (gameState.boardState[row][column].piece === 'none') {
      possibleTargets.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargets.push({
        row,
        column,
      });
      if (gameState.boardState[row][column].piece !== 'king') break;
    } else if (
      gameState.boardState[row][column].player === piece.player &&
      attackTargetCheck
    ) {
      possibleTargets.push({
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
      possibleTargets.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargets.push({
        row,
        column,
      });
      if (gameState.boardState[row][column].piece !== 'king') break;
    } else if (
      gameState.boardState[row][column].player === piece.player &&
      attackTargetCheck
    ) {
      possibleTargets.push({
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
      possibleTargets.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargets.push({
        row,
        column,
      });
      if (gameState.boardState[row][column].piece !== 'king') break;
    } else if (
      gameState.boardState[row][column].player === piece.player &&
      attackTargetCheck
    ) {
      possibleTargets.push({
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
      possibleTargets.push({
        row,
        column,
      });
    } else if (gameState.boardState[row][column].player !== piece.player) {
      possibleTargets.push({
        row,
        column,
      });
      if (gameState.boardState[row][column].piece !== 'king') break;
    } else if (
      gameState.boardState[row][column].player === piece.player &&
      attackTargetCheck
    ) {
      possibleTargets.push({
        row,
        column,
      });
      break;
    } else {
      break;
    }
  }

  return possibleTargets;
};

export const possibleTargetSquaresOfQueen = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
): SquarePosition[] => {
  const bishopSquares = possibleTargetSquaresOfBishop(
    gameState,
    piecePosition,
    attackTargetCheck
  );

  const rookSquares = possibleTargetSquaresOfRook(
    gameState,
    piecePosition,
    attackTargetCheck
  );

  return bishopSquares.concat(rookSquares);
};

export const possibleTargetSquaresOfKing = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
): SquarePosition[] => {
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

      if (
        gameState.boardState[row][column].piece !== 'none' &&
        gameState.boardState[row][column].player === gameState.currentPlayer &&
        !attackTargetCheck
      ) {
        continue;
      }

      possibleTargets.push({ row, column });
    }
  }

  if (!isCheck(gameState)) {
    gameState.castlingPosibilities.forEach((castlingPosibility) => {
      const isMovableToCastle = (row: number, column: number): boolean => {
        if (
          gameState.boardState[row][column].piece === 'none' &&
          !isSquareUnderAttackByEnemy(gameState, { row, column })
        ) {
          return true;
        }

        return false;
      };

      if (castlingPosibility.player === gameState.currentPlayer) {
        if (
          isMovableToCastle(piecePosition.row, piecePosition.column + 1) &&
          isMovableToCastle(piecePosition.row, piecePosition.column + 2) &&
          castlingPosibility.option === 'kingside'
        ) {
          possibleTargets.push({
            row: piecePosition.row,
            column: piecePosition.column + 2,
          });
        }

        if (
          isMovableToCastle(piecePosition.row, piecePosition.column - 1) &&
          isMovableToCastle(piecePosition.row, piecePosition.column - 2) &&
          isMovableToCastle(piecePosition.row, piecePosition.column - 3) &&
          castlingPosibility.option === 'queenside'
        ) {
          possibleTargets.push({
            row: piecePosition.row,
            column: piecePosition.column - 2,
          });
        }
      }
    });
  }

  if (attackTargetCheck) {
    return possibleTargets;
  }

  return possibleTargets.filter(
    (square) => !isSquareUnderAttackByEnemy(gameState, square)
  );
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

export const getAllAttackedSquares = (
  gameState: GameState,
  player: Player
): SquarePosition[] => {
  const attackedSquares: SquarePosition[] = [];

  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 8; column++) {
      if (
        gameState.boardState[row][column].piece !== 'none' &&
        gameState.boardState[row][column].player === player
      ) {
        const piecePosition: SquarePosition = {
          row,
          column,
        };

        // if (gameState.boardState[row][column].piece === 'pawn') {
        //   const targets = getAllPawnAttackSquares(
        //     gameState,
        //     player,
        //     piecePosition
        //   );
        //   attackedSquares.push(...targets);
        // } else {

        const clonedGameState = cloneGameState(gameState);
        clonedGameState.currentPlayer = player;

        const targets = possibleTargetSquares(
          clonedGameState,
          piecePosition,
          true
        );
        attackedSquares.push(...targets);
      }
    }
  }

  return attackedSquares.filter(
    (square, index) =>
      attackedSquares.findIndex(
        (otherSquare) =>
          otherSquare.row === square.row && otherSquare.column === square.column
      ) === index
  );
};

export const cloneGameState = (gameState: GameState): GameState => {
  const {
    boardState,
    castlingPosibilities,
    squaresAttackedByBlack,
    squaresAttackedByWhite,
    ...rest
  } = gameState;

  return {
    boardState: boardState.map((row) => row.map((square) => ({ ...square }))),
    castlingPosibilities: castlingPosibilities.map((castlingPosibility) => ({
      ...castlingPosibility,
    })),
    squaresAttackedByBlack: squaresAttackedByBlack.map((square) => ({
      ...square,
    })),
    squaresAttackedByWhite: squaresAttackedByWhite.map((square) => ({
      ...square,
    })),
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

export const movePiece = (
  currentGameState: GameState,
  startPosition: SquarePosition,
  targetPosition: SquarePosition
): NextGameState => {
  const gameState = cloneGameState(currentGameState);

  const piece = gameState.boardState[startPosition.row][startPosition.column];

  if (piece.piece === 'none') {
    return { type: 'no promotion', gameState };
  }

  if (piece.player !== gameState.currentPlayer) {
    return { type: 'no promotion', gameState };
  }

  if (
    gameState.boardState[targetPosition.row][targetPosition.column].player ===
    gameState.currentPlayer
  ) {
    return { type: 'no promotion', gameState };
  }

  if (
    piece.piece === 'pawn' ||
    gameState.boardState[targetPosition.row][targetPosition.column].piece !==
      'none'
  ) {
    gameState.halfMovesSincePawnAction = 0;
  } else {
    gameState.halfMovesSincePawnAction += 1;
  }

  if (piece.piece === 'king') {
    gameState.castlingPosibilities = gameState.castlingPosibilities.filter(
      (castlingPosibility) =>
        castlingPosibility.player !== gameState.currentPlayer
    );
  } else if (piece.piece === 'rook') {
    const castleSide = {
      0: 'queenside',
      7: 'kingside',
    }[startPosition.column];

    if (castleSide) {
      gameState.castlingPosibilities = gameState.castlingPosibilities.filter(
        (castlingPosibility) => {
          return (
            castlingPosibility.player !== gameState.currentPlayer ||
            castlingPosibility.option !== castleSide
          );
        }
      );
    }
  }

  gameState.boardState[targetPosition.row][targetPosition.column] =
    gameState.boardState[startPosition.row][startPosition.column];

  if (
    piece.piece === 'king' &&
    Math.abs(startPosition.column - targetPosition.column) === 2
  ) {
    const rookColumn = targetPosition.column === 2 ? 0 : 7;
    const rookTargetColumn = targetPosition.column === 2 ? 3 : 5;

    gameState.boardState[targetPosition.row][rookTargetColumn] = {
      piece: 'rook',
      player: gameState.currentPlayer,
    };

    gameState.boardState[targetPosition.row][rookColumn] = {
      piece: 'none',
    };
  }

  gameState.boardState[startPosition.row][startPosition.column] = {
    piece: 'none',
  };

  if (
    gameState.enPassantTarget &&
    targetPosition.row === gameState.enPassantTarget.row &&
    targetPosition.column === gameState.enPassantTarget.column
  ) {
    if (targetPosition.row === 2) {
      gameState.boardState[3][gameState.enPassantTarget.column] = {
        piece: 'none',
      };
    } else if (targetPosition.row === 5) {
      gameState.boardState[4][gameState.enPassantTarget.column] = {
        piece: 'none',
      };
    }
  }

  gameState.enPassantTarget = null;
  if (piece.piece === 'pawn') {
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
  }

  if (piece.piece === 'pawn') {
    if (
      gameState.boardState[targetPosition.row][targetPosition.column].piece ===
      'pawn'
    ) {
      if (
        (gameState.boardState[targetPosition.row][targetPosition.column]
          .player === 'white' &&
          targetPosition.row === 0) ||
        (gameState.boardState[targetPosition.row][targetPosition.column]
          .player === 'black' &&
          targetPosition.row === 7)
      ) {
        const promoteTo = (piece: PromotionPiece) => {
          const clonedGameState = cloneGameState(gameState);
          clonedGameState.boardState[targetPosition.row][
            targetPosition.column
          ].piece = piece;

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
    }
  }

  gameState.squaresAttackedByWhite = getAllAttackedSquares(gameState, 'white');
  gameState.squaresAttackedByBlack = getAllAttackedSquares(gameState, 'black');
  gameState.currentPlayer =
    gameState.currentPlayer === 'white' ? 'black' : 'white';

  return {
    type: 'no promotion',
    gameState,
  };
};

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
  castlingPosibilities: [
    { option: 'kingside', player: 'white' },
    { option: 'queenside', player: 'white' },
    { option: 'kingside', player: 'black' },
    { option: 'queenside', player: 'black' },
  ],
  enPassantTargets: [],
  halfMovesSincePawnAction: 0,
  fullMoves: 1,

  squaresAttackedByBlack: [],
  squaresAttackedByWhite: [],
};
initialGameState.squaresAttackedByBlack = getAllAttackedSquares(
  initialGameState,
  'black'
);
initialGameState.squaresAttackedByWhite = getAllAttackedSquares(
  initialGameState,
  'white'
);
