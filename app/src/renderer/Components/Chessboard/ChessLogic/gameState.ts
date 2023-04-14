export type Player = 'black' | 'white';

export type Piece = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';

export type CastelingOption = 'kingside' | 'queenside';

export type SquareState = { piece: 'none' } | { piece: Piece; player: Player };

export type SquarePosition = { row: number; column: number };

export type GameState = {
  boardState: SquareState[][];
  currentPlayer: Player;
  castelingPosibilities: { option: CastelingOption; player: Player }[];
  enPassantTargets: SquarePosition[];
  halfMovesSincePawnAction: number;
  fullMoves: number;
};
