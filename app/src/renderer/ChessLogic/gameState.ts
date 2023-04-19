export type Player = 'black' | 'white';

export type Piece = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';

export type CastlingOption = 'kingside' | 'queenside';

export type CastlingPosibility = { option: CastlingOption; player: Player };

export type FilledSquareState = { piece: Piece; player: Player };

export type SquareState = { piece: 'none' } | FilledSquareState;

export type SquarePosition = { row: number; column: number };

export type GameState = {
  boardState: SquareState[][];
  currentPlayer: Player;
  castlingPosibilities: CastlingPosibility[];
  enPassantTargets: SquarePosition[];
  halfMovesSincePawnAction: number;
  fullMoves: number;

  sqauresAttackedByBlack: SquarePosition[];
  sqauresAttackedByWhite: SquarePosition[];
};
