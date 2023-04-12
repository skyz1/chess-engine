import './Board.scss';
import Row from '../Row/Row';

const ROW = [8, 7, 6, 5, 4, 3, 2, 1];

function Board() {
  return (
    <div className="board">
      {ROW.map((row) => (
        <Row number={row} />
      ))}
    </div>
  );
}

export default Board;
