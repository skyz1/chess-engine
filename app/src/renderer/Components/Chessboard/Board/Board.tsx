import { useState } from 'react';
import {
  isCheckmate,
  isDraw,
  isStalemate,
  movePiece,
  possibleTargetSquares,
} from '../ChessLogic/chessLogic';
import { GameState, SquarePosition } from '../ChessLogic/gameState';
import Row from '../Row/Row';
import './Board.scss';

function Board() {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [selectedSquare, setSelectedSquare] = useState<SquarePosition>();

  if (isCheckmate(gameState)) {
    // TODO: Proper view
    return <div>Checkmate</div>;
  }

  if (isDraw(gameState)) {
    // TODO: Proper view
    return <div>Draw</div>;
  }

  if (isStalemate(gameState)) {
    // TODO: Proper view
    return <div>Draw</div>;
  }

  const targetSquares = selectedSquare
    ? possibleTargetSquares(gameState, selectedSquare)
    : [];

  // TODO: Handle events
  const onSquareClicked = (squarePosition: SquarePosition) => {
    if (
      selectedSquare &&
      targetSquares.some(
        (position) =>
          position.row === squarePosition.row &&
          position.column === squarePosition.column
      )
    ) {
      setGameState(movePiece(gameState, selectedSquare, squarePosition));
      setSelectedSquare(undefined);
    } else {
      setSelectedSquare(squarePosition);
    }
  };

  return (
    <div className="board">
      {ROW.map((row) => (
        <Row number={row} />
      ))}
    </div>
  );
}

export default Board;
