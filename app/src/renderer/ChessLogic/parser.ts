import { getAllAttackedSquares } from './chessLogic';
import {
  CastlingPosibility,
  FilledSquareState,
  GameState,
  Player,
  SquarePosition,
  SquareState,
} from './gameState';

export function parseFen(fen: string): GameState {
  const parts = fen.split(' ');

  if (parts.length !== 6) {
    throw Error('Invalid FEN');
  }

  // TODO: Board state
  const pieceMap = {
    R: { piece: 'rook', player: 'white' },
    N: { piece: 'knight', player: 'white' },
    B: { piece: 'bishop', player: 'white' },
    Q: { piece: 'queen', player: 'white' },
    K: { piece: 'king', player: 'white' },
    P: { piece: 'pawn', player: 'white' },
    r: { piece: 'rook', player: 'black' },
    n: { piece: 'knight', player: 'black' },
    b: { piece: 'bishop', player: 'black' },
    q: { piece: 'queen', player: 'black' },
    k: { piece: 'king', player: 'black' },
    p: { piece: 'pawn', player: 'black' },
  } as { [key: string]: FilledSquareState };
  const ranks = parts[0].split('/');
  const boardState = ranks.map((rank) => {
    const row = [] as SquareState[];
    for (let i = 0; i < rank.length; i += 1) {
      const number = rank.charCodeAt(i) - 48;
      if (number > 0 && number <= 8) {
        for (let j = 0; j < number; j += 1) {
          row.push({ piece: 'none' });
        }
      } else {
        const piece = pieceMap[rank[i]];
        if (!piece) {
          throw Error('Invalid board state in FEN');
        }
        row.push(piece);
      }
    }
    return row;
  });
  if (boardState.length !== 8 || boardState.some((row) => row.length !== 8)) {
    throw Error(`Invalid board state in FEN`);
  }

  // Active color
  const colorMap = {
    w: 'white',
    b: 'black',
  } as { [key: string]: Player };
  const currentPlayer = colorMap[parts[1]];
  if (!currentPlayer) {
    throw Error('Invalid active color in FEN');
  }

  // Castling availibility
  const castlingPosibilities = [] as CastlingPosibility[];
  if (parts[2][0] === 'K') {
    parts[2] = parts[2].slice(1);
    castlingPosibilities.push({ option: 'kingside', player: 'white' });
  }
  if (parts[2][0] === 'Q') {
    parts[2] = parts[2].slice(1);
    castlingPosibilities.push({ option: 'queenside', player: 'white' });
  }
  if (parts[2][0] === 'k') {
    parts[2] = parts[2].slice(1);
    castlingPosibilities.push({ option: 'kingside', player: 'black' });
  }
  if (parts[2][0] === 'q') {
    parts[2] = parts[2].slice(1);
    castlingPosibilities.push({ option: 'queenside', player: 'black' });
  }
  if (castlingPosibilities.length === 0 ? parts[2] !== '-' : parts[2] !== '') {
    throw Error('Invalid castling availibility in FEN');
  }

  // TODO: En passant target square
  const enPassantTargets = [] as SquarePosition[];
  if (parts[3].length === 2) {
    const target = {
      column: parts[3].charCodeAt(0) - 97,
      row: parts[3].charCodeAt(1) - 49,
    };
    if (
      target.column < 0 ||
      target.column >= 8 ||
      target.row < 0 ||
      target.row >= 8
    ) {
      throw Error('Invalid castling availibility in FEN');
    }
    enPassantTargets.push(target);
  }
  if (parts[3] !== '-' && enPassantTargets.length !== 1) {
    throw Error('Invalid castling availibility in FEN');
  }

  // Halfmove clock
  const halfMovesSincePawnAction = Number(parts[4]);
  if (Number.isNaN(halfMovesSincePawnAction)) {
    throw Error('Invalid halfmove clock in FEN');
  }

  // Fullmove number
  const fullMoves = Number(parts[5]);
  if (Number.isNaN(fullMoves)) {
    throw Error('Invalid fullmove number in FEN');
  }

  const gameState = {
    boardState,
    currentPlayer,
    castlingPosibilities,
    enPassantTargets,
    halfMovesSincePawnAction,
    fullMoves,
    history: [],
    squaresAttackedByBlack: [],
    squaresAttackedByWhite: [],
  } as GameState;

  gameState.squaresAttackedByWhite = getAllAttackedSquares(gameState, 'white');
  gameState.squaresAttackedByBlack = getAllAttackedSquares(gameState, 'black');

  return gameState;
}

export default parseFen;
