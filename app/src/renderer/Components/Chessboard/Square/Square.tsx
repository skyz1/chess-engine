import { useDrop } from 'react-dnd';
import { SquarePosition, SquareState } from '../../../ChessLogic/gameState';
import { Outcome } from '../Board/Board';
import Piece from '../Piece/Piece';
import './Square.scss';

type Props = {
  selected: boolean;
  movable: boolean;
  char: string;
  row: number;
  column: number;
  piece: SquareState;
  targetSquares: SquarePosition[];
  onClick: () => void;
  outcome?: Outcome;
};

function Square({
  selected,
  movable,
  char,
  row,
  column,
  piece,
  targetSquares,
  onClick,
  outcome,
}: Props) {
  const id = `${char}${row}`;
  const [{ isOver }, drop] = useDrop({
    accept: 'piece',
    drop: onClick,
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  });

  return (
    <button
      onClick={onClick}
      type="button"
      className={`square ${selected && 'selected'} ${
        isOver &&
        targetSquares.some(
          (position) => position.row === row && position.column === column
        ) &&
        'is_over'
      } ${
        outcome &&
        piece.piece === 'king' &&
        outcome !== 'draw' &&
        outcome !== piece.player &&
        'mate'
      } ${outcome && piece.piece === 'king' && outcome === 'draw' && 'draw'}`}
      id={id}
      key={id}
      ref={drop}
      style={{
        gridRow: row + 1,
        gridColumn: column + 1,
      }}
    >
      {movable && (
        <div className="indicator-container">
          <div
            className={`${
              piece?.piece !== 'none'
                ? 'take_piece_indicator'
                : 'circle_indicator'
            }`}
          />
        </div>
      )}
      {piece?.piece !== 'none' && (
        <Piece piece={piece} selected={selected} onDragStart={onClick} />
      )}
    </button>
  );
}

export default Square;
