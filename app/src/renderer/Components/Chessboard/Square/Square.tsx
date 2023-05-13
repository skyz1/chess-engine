import { useDrop } from 'react-dnd';
import { movePiece } from '../../../ChessLogic/chessLogic';
import { SquarePosition, SquareState } from '../../../ChessLogic/gameState';
import { useGameState } from '../../../context/gameState';
import Piece from '../Piece/Piece';
import './Square.scss';
import { addMadeMove } from '../../../ChessLogic/algebraicNotation';

type Props = {
  selected: boolean;
  movable: boolean;
  char: string;
  row: number;
  column: number;
  piece: SquareState;
  selectedSquare: SquarePosition | undefined;
  targetSquares: SquarePosition[];
  setSelectedSquare: () => void;
  onClick: () => void;
};

function Square({
  selected,
  movable,
  char,
  row,
  column,
  piece,
  selectedSquare,
  targetSquares,
  setSelectedSquare,
  onClick,
}: Props) {
  const id = `${char}${row}`;
  const { gameState, setGameState } = useGameState();
  const [{ isOver }, drop] = useDrop({
    accept: 'piece',
    drop: () => {
      if (
        selectedSquare &&
        targetSquares.some(
          (position) => position.row === row && position.column === column
        )
      ) {
        addMadeMove(gameState, selectedSquare, { row, column });
        setGameState(movePiece(gameState, selectedSquare, { row, column }));
        setSelectedSquare();
      } else {
        setSelectedSquare();
      }
    },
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
      }`}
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
