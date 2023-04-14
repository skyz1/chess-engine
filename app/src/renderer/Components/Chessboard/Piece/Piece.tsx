import { FilledSquareState } from '../ChessLogic/gameState';
import styles from './Piece.module.scss';

type Props = {
  piece: FilledSquareState;
};

const getPieceImagePosition = (piece: FilledSquareState) => {
  const { player, piece: pieceType } = piece;

  const pieceTypeToImagePosition = {
    king: 0,
    queen: 1,
    bishop: 2,
    knight: 3,
    rook: 4,
    pawn: 5,
  };

  const playerToImagePosition = {
    white: 0,
    black: 1,
  };

  const pieceImagePosition = {
    x: pieceTypeToImagePosition[pieceType],
    y: playerToImagePosition[player],
  };

  return pieceImagePosition;
};

function Piece({ piece }: Props) {
  const piecePosition = getPieceImagePosition(piece);

  return (
    <button type="button" className={styles.piece}>
      <div
        draggable
        className={styles.piece_image}
        data-position-x={piecePosition.x * 320}
        data-position-y={piecePosition.y * 320}
      />
    </button>
  );
}

export default Piece;
