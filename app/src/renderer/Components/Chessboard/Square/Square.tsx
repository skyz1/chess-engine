import './Square.scss';

function Square(props: { color: string; char: string; row: number }) {
  const { color, char, row } = props;
  const id = `${char}${row}`;
  return <div className={`square ${color}`} id={id} key={id} />;
}

export default Square;
