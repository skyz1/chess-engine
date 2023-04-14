import { SquareState } from '../ChessLogic/gameState';
import Piece from '../Piece/Piece';
import './Square.scss';

type Props = {
  color: string;
  char: string;
  row: number;
  piece: SquareState;
};

function Square({ color, char, row, piece }: Props) {
  const id = `${char}${row}`;
  // TODO: Display piece
  return (
    <div className={`square ${color}`} id={id} key={id}>
      {piece?.piece !== 'none' && <Piece piece={piece} />}
    </div>
  );
}
export default Square;
