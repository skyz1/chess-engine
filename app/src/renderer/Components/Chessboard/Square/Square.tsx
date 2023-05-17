import { useDrop } from 'react-dnd';
import { isPlayerInCheck } from 'renderer/ChessLogic/check';
import { useGameState } from 'renderer/context/gameState';
import { SquareState } from '../../../ChessLogic/gameState';
import Piece from '../Piece/Piece';
import './Square.scss';

type Props = {
  row: number;
  column: number;
  piece: SquareState;

  selected: boolean;
  movable: boolean;

  onClick: () => void;
};

function Square({ selected, movable, row, column, piece, onClick }: Props) {
  const { gameState, outcome } = useGameState();

  const [{ isOver }, drop] = useDrop({
    accept: 'piece',
    drop: onClick,
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
    canDrop: () => movable && !outcome,
  });

  return (
    <button
      onClick={onClick}
      type="button"
      className={`square ${selected && 'selected'} ${
        (outcome || piece.player !== gameState.currentPlayer) && 'cantMove'
      } ${
        !outcome &&
        piece.piece === 'king' &&
        isPlayerInCheck(gameState, piece.player) &&
        'check'
      } ${isOver && movable && 'is_over'} ${
        outcome &&
        piece.piece === 'king' &&
        outcome !== 'draw' &&
        outcome !== piece.player &&
        'mate'
      } ${outcome && piece.piece === 'king' && outcome === 'draw' && 'draw'}`}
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
      {piece && piece.piece !== 'none' && (
        <Piece
          piece={piece}
          selected={selected}
          onDragStart={onClick}
          canDrag={!outcome && piece.player === gameState.currentPlayer}
        />
      )}
    </button>
  );
}

export default Square;
