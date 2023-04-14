import { SquareState } from '../ChessLogic/gameState';
import './Square.scss';

function Square(props: {
  color: string;
  char: string;
  row: number;
  piece: SquareState;
}) {
  const { color, char, row, piece } = props;
  const id = `${char}${row}`;
  // TODO: Display piece
  return <div className={`square ${color}`} id={id} key={id} />;
}

export default Square;
