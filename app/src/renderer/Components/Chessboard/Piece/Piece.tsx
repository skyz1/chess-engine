import { useDrag, DragPreviewImage } from 'react-dnd';
import { getEmptyImage } from 'react-dnd-html5-backend';
import { CSSProperties, useEffect } from 'react';
import { FilledSquareState } from '../../../ChessLogic/gameState';
import styles from './Piece.module.scss';
import { PieceDragLayer } from './PieceDragLayer';

type Props = {
  piece: FilledSquareState;
  selected: boolean;
  onDragStart: () => void;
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

function getStyles(
  left: number,
  top: number,
  isDragging: boolean
): CSSProperties {
  const transform = `translate3d(${left}px, ${top}px, 0)`;
  return {
    position: 'absolute',
    transform,
    WebkitTransform: transform,
    // IE fallback: hide the real node using CSS when dragging
    // because IE will ignore our custom "empty image" drag preview.
    opacity: isDragging ? 0 : 1,
    height: isDragging ? 0 : '',
  };
}

function Piece({ piece, selected, onDragStart }: Props) {
  const piecePosition = getPieceImagePosition(piece);

  const [{ isDragging }, drag, dragPreview] = useDrag({
    type: 'piece',
    collect: (monitor) => {
      return {
        isDragging: monitor.isDragging(),
      };
    },
  });

  // useEffect(() => {
  //   dragPreview(getEmptyImage(), { captureDraggingState: true });
  // }, []);

  useEffect(() => {
    if (selected) {
      return;
    }

    if (isDragging) {
      onDragStart();
    }
  }, [isDragging, onDragStart, selected]);

  return (
    <div className={styles.piece}>
      <DragPreviewImage
        connect={dragPreview}
        src="./1920px-Chess_Pieces_Sprite.svg.png"
      />
      {/* <PieceDragLayer
        dataPositionX={piecePosition.x * 320}
        dataPositionY={piecePosition.y * 320}
      /> */}
      {isDragging ? (
        <PieceDragLayer
          dataPositionX={piecePosition.x * 320}
          dataPositionY={piecePosition.y * 320}
        />
      ) : (
        <div
          ref={drag}
          className={styles.piece_image}
          data-position-x={piecePosition.x * 320}
          data-position-y={piecePosition.y * 320}
        />
      )}
    </div>
  );
}

export default Piece;
