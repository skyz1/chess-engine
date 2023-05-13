export type Player = 'black' | 'white';

export type PromotionPiece = 'knight' | 'bishop' | 'rook' | 'queen';

export type Piece = 'pawn' | PromotionPiece | 'king';

export type CastlingOption = 'kingside' | 'queenside';

export type CastlingPosibility = { option: CastlingOption; player: Player };

export type FilledSquareState = { piece: Piece; player: Player };

export type SquareState =
  | { piece: 'none'; player: undefined }
  | FilledSquareState;

export type SquarePosition = { row: number; column: number };

export type GameState = {
  boardState: SquareState[][];
  currentPlayer: Player;
  castlingPosibilities: CastlingPosibility[];
  enPassantTarget: SquarePosition | null;
  halfMovesSincePawnAction: number;
  fullMoves: number;
  history: string[];
  madeMoves: string[];
  squaresAttackedByBlack?: SquarePosition[];
  squaresAttackedByWhite?: SquarePosition[];
};
