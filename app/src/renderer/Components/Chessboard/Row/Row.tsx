import { SquareState } from '../ChessLogic/gameState';
import Square from '../Square/Square';
import './Row.scss';

interface IChar {
  [key: number]: string;
}
const chars: IChar = {
  1: 'a',
  2: 'b',
  3: 'c',
  4: 'd',
  5: 'e',
  6: 'f',
  7: 'g',
  8: 'h',
};

function Row(props: { number: number; row: SquareState[] }) {
  const { number, row } = props;
  return (
    <div className="row" key={`ROW-${number}`} id={`${number}`}>
      {row.map((piece, squareNumber) => {
        const alternate = number % 2 === 0 ? 1 : 0;
        const color = (squareNumber + alternate) % 2 === 0 ? 'dark' : 'light';
        return (
          <Square
            color={color}
            char={chars[squareNumber]}
            row={number}
            piece={piece}
          />
        );
      })}
    </div>
  );
}

export default Row;
