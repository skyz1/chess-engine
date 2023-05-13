/* eslint-disable */
import {
  isCheck,
  isFieldUnderSimpleAttackByOpponent,
  isPlayerInCheck,
} from './check';
import { GameState, Player, PromotionPiece, SquarePosition } from './gameState';

export function possibleTargetSquares(
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false,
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
    return possibleSquares.filter((square) => {
      const newGameState: NextGameState = movePiece(
        gameState,
        piecePosition,
        square
      );

      if (newGameState.type !== 'promotion') {
        return !isPlayerInCheck(newGameState.gameState, piece.player);
      }

      // almost never happens
      return (
        !isPlayerInCheck(newGameState.queen, piece.player) ||
        !isPlayerInCheck(newGameState.knight, piece.player)
      );
    });
  }

  return possibleSquares;
}

export const possibleTargetSquaresOfPawn = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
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
        gameState.enPassantTarget?.column === piecePosition.column)
    );
  };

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
      (canTake(piecePosition.row + 1, piecePosition.column + 1) ||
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
      (canTake(piecePosition.row + 1, piecePosition.column - 1) ||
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
      (canTake(piecePosition.row - 1, piecePosition.column + 1) ||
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
      (canTake(piecePosition.row - 1, piecePosition.column - 1) ||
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
      coordinate.row <= 7 &&
      coordinate.column >= 0 &&
      coordinate.column <= 7
    ) {
      const target = gameState.boardState[coordinate.row][coordinate.column];
      if (
        target.piece === 'none' ||
        target.player !== piece.player ||
        attackTargetCheck
      ) {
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
  direction: SquarePosition,
  attackTargetCheck: boolean = false
) {
  const possibleTargets = [];
  const { row: deltaRow, column: deltaColumn } = direction;
  row += deltaRow;
  column += deltaColumn;

  while (row >= 0 && row < 7 && column >= 0 && column < 7) {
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
      if (target.piece !== 'king') break;
    } else if (target.player === player && attackTargetCheck) {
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
  directions: SquarePosition[],
  attackTargetCheck: boolean = false
) {
  return directions.flatMap((direction) =>
    getTargetSquaresInDirection(
      gameState,
      player,
      piecePosition.row,
      piecePosition.column,
      direction,
      attackTargetCheck
    )
  );
}

export const possibleTargetSquaresOfBishop = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  if (piece.piece !== 'bishop') {
    throw new Error('Piece is not a bishop');
  }

  return getTargetSquaresInDirections(
    gameState,
    piece.player,
    piecePosition,
    [
      { row: 1, column: 1 },
      { row: -1, column: 1 },
      { row: 1, column: -1 },
      { row: -1, column: -1 },
    ],
    attackTargetCheck
  );
};

export const possibleTargetSquaresOfRook = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  if (piece.piece !== 'rook') {
    throw new Error('Piece is not a rook');
  }

  return getTargetSquaresInDirections(
    gameState,
    piece.player,
    piecePosition,
    [
      { row: 1, column: 0 },
      { row: -1, column: 0 },
      { row: 0, column: 1 },
      { row: 0, column: -1 },
    ],
    attackTargetCheck
  );
};

export const possibleTargetSquaresOfQueen = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
): SquarePosition[] => {
  const piece = gameState.boardState[piecePosition.row][piecePosition.column];
  if (piece.piece !== 'queen') {
    throw new Error('Piece is not a queen');
  }

  return getTargetSquaresInDirections(
    gameState,
    piece.player,
    piecePosition,
    [
      { row: 1, column: 1 },
      { row: 0, column: 1 },
      { row: -1, column: 1 },
      { row: 1, column: 0 },
      { row: -1, column: 0 },
      { row: 1, column: -1 },
      { row: 0, column: -1 },
      { row: -1, column: -1 },
    ],
    attackTargetCheck
  );
};

export const possibleTargetSquaresOfKing = (
  gameState: GameState,
  piecePosition: SquarePosition,
  attackTargetCheck: boolean = false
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
      if (
        target.piece !== 'none' &&
        target.player === piece.player &&
        !attackTargetCheck
      ) {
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
          isMovableToCastle(piecePosition.row, piecePosition.column - 3)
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
    ({ row, column }) =>
      !isFieldUnderSimpleAttackByOpponent(gameState, piece.player, row, column)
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
  if (player === 'black' && gameState.squaresAttackedByBlack) {
    return gameState.squaresAttackedByBlack;
  } else if (player === 'white' && gameState.squaresAttackedByWhite) {
    return gameState.squaresAttackedByWhite;
  }

  const attackedSquares: SquarePosition[] = [];

  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 8; column++) {
      const piece = gameState.boardState[row][column];
      if (piece.piece !== 'none' && piece.player === player) {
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

        const targets = possibleTargetSquares(
          gameState,
          piecePosition,
          true,
          false
        );
        attackedSquares.push(...targets);
      }
    }
  }

  // FIXME: Use Set when positions are not references anymore
  const distinct: SquarePosition[] = [];
  for (let i = 0; i < attackedSquares.length; i++) {
    if (
      !distinct.find(
        (pos) =>
          pos.row === attackedSquares[i].row &&
          pos.column === attackedSquares[i].column
      )
    ) {
      distinct.push(attackedSquares[i]);
    }
  }

  if (player === 'white') {
    gameState.squaresAttackedByWhite = distinct;
  } else {
    gameState.squaresAttackedByBlack = distinct;
  }

  return distinct;
};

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
    boardState: boardState.map((row) => row.map((square) => ({ ...square }))),
    castlingPosibilities: castlingPosibilities.map((castlingPosibility) => ({
      ...castlingPosibility,
    })),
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

  const targetPiece =
    gameState.boardState[targetPosition.row][targetPosition.column];
  if (
    targetPiece.piece !== 'none' &&
    targetPiece.player === gameState.currentPlayer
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

  gameState.history.push(JSON.stringify(gameState.boardState));

  // castling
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
      player: undefined,
    };
  }

  gameState.boardState[startPosition.row][startPosition.column] = {
    piece: 'none',
    player: undefined,
  };

  if (
    gameState.enPassantTarget &&
    targetPosition.row === gameState.enPassantTarget.row &&
    targetPosition.column === gameState.enPassantTarget.column
  ) {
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

  // promotion
  if (piece.piece === 'pawn') {
    const target =
      gameState.boardState[targetPosition.row][targetPosition.column];
    if (target.piece === 'pawn') {
      if (
        (target.player === 'white' && targetPosition.row === 0) ||
        (target.player === 'black' && targetPosition.row === 7)
      ) {
        const promoteTo = (piece: PromotionPiece) => {
          const clonedGameState = cloneGameState(gameState);
          clonedGameState.boardState[targetPosition.row][
            targetPosition.column
          ].piece = piece;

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

  gameState.currentPlayer =
    gameState.currentPlayer === 'white' ? 'black' : 'white';

  return {
    type: 'no promotion',
    gameState,
  };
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
