import Square from '../Square/Square';
import './Row.scss';

const SQUARES = [1, 2, 3, 4, 5, 6, 7, 8];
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

function Row(props: { number: number }) {
  const { number } = props;
  return (
    <div className="row" key={number} id={`${number}`}>
      {SQUARES.map((square) => {
        const alternate = number % 2 === 0 ? 1 : 0;
        const color = (square + alternate) % 2 === 0 ? 'dark' : 'light';
        return <Square color={color} char={chars[square]} row={number} />;
      })}
    </div>
  );
}

export default Row;
