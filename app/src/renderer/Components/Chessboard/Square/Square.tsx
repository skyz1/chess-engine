import { SquareState } from '../ChessLogic/gameState';
import Piece from '../Piece/Piece';
import './Square.scss';

type Props = {
  selected: boolean;
  movable: boolean;
  char: string;
  row: number;
  piece: SquareState;
  onClick: () => void;
};

function Square({ selected, movable, char, row, piece, onClick }: Props) {
  const id = `${char}${row}`;
  // TODO: Display piece
  return (
    <button
      onClick={onClick}
      type="button"
      className={`square ${selected && 'selected'}`}
      id={id}
      key={id}
    >
      {movable && (
        <div
          className={`${
            piece?.piece !== 'none'
              ? 'take_piece_indicator'
              : 'circle_indicator'
          }`}
        />
      )}
      {piece?.piece !== 'none' && <Piece piece={piece} />}
    </button>
  );
}
export default Square;
