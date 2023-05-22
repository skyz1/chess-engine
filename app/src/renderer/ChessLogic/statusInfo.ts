import { FilledSquareState, GameState, Piece, Player } from './gameState';

type PieceCounts = {
  [piece in Piece]: number;
};

export const countPieces = (
  gameState: GameState,
  player?: Player
): PieceCounts =>
  gameState.boardState
    .flat()
    .filter(
      (square): square is FilledSquareState =>
        square.piece !== 'none' && (!player || square.player === player)
    )
    .map((square) => square.piece)
    .reduce((counts, piece) => {
      counts[piece] = (counts[piece] ?? 0) + 1;
      return counts;
    }, {} as PieceCounts);

const otherPlayer = (player: Player): Player =>
  player === 'white' ? 'black' : 'white';

const pieceValues: PieceCounts = {
  bishop: 3,
  king: 0,
  knight: 3,
  pawn: 1,
  queen: 9,
  rook: 5,
};

export const takenPieces = (
  gameState: GameState,
  player: Player
): PieceCounts => {
  const ownPieceCounts = countPieces(gameState, player);
  const otherPlayersPieceCounts = countPieces(gameState, otherPlayer(player));

  return (Object.keys(pieceValues) as Piece[]).reduce((result, piece) => {
    const difference =
      (ownPieceCounts[piece] ?? 0) - (otherPlayersPieceCounts[piece] ?? 0);
    result[piece] = difference > 0 ? difference : 0;
    return result;
  }, {} as PieceCounts);
};

export const additionalPieces = (
  gameState: GameState,
  player: Player
): number => {
  const sumValues = (pieceCounts: PieceCounts) =>
    (Object.keys(pieceCounts) as Piece[]).reduce(
      (sum, piece) => sum + pieceCounts[piece] * pieceValues[piece],
      0
    );

  return (
    sumValues(countPieces(gameState, player)) -
    sumValues(countPieces(gameState, otherPlayer(player)))
  );
};

export const flattenCounts = (pieceCounts: PieceCounts): Piece[] =>
  (Object.keys(pieceCounts) as Piece[])
    .flatMap((piece) => (Array(pieceCounts[piece]) as Piece[]).fill(piece))
    .sort((a, b) => pieceValues[b] - pieceValues[a]);
