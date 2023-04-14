import { useState } from 'react';
import {
  initialGameState,
  isCheckmate,
  isDraw,
  isStalemate,
  movePiece,
  possibleTargetSquares,
} from '../ChessLogic/chessLogic';
import { GameState, SquarePosition } from '../ChessLogic/gameState';
import './Board.scss';
import Square from '../Square/Square';

function Board() {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [selectedSquare, setSelectedSquare] = useState<SquarePosition>();

  // TODO: DO THIS WITH POPUPS INSTEAD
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
    console.log(targetSquares);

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

  // TODO: Highlight selected square and target squares
  // TODO: Find a way to handle pawn promotion
  return (
    <div className="board chess_grid">
      <div className="board_background chess_grid">
        {
          // insert 64 divs with alternating background colors
          Array.from({ length: 64 }, (_, index) => (
            <div
              className={`board_background_square ${
                (index + Math.floor(index / 8)) % 2 === 0 ? 'light' : 'dark'
              }`}
            />
          ))
        }
      </div>
      {gameState.boardState.map((row, rowNumber: number) => {
        return row.map((square, columnNumber: number) => {
          return (
            <Square
              selected={
                selectedSquare?.row === rowNumber &&
                selectedSquare?.column === columnNumber &&
                square?.piece !== 'none'
              }
              movable={targetSquares.some(
                (position) =>
                  position.row === rowNumber && position.column === columnNumber
              )}
              char={String.fromCharCode(97 + columnNumber)}
              row={rowNumber + 1}
              piece={square}
              onClick={() =>
                onSquareClicked({ row: rowNumber, column: columnNumber })
              }
            />
          );
        });
      })}
      {/* {gameState.boardState.map((row, rowNumber) => (
        <Row row={row} number={rowNumber} />
      ))} */}
    </div>
  );
}

export default Board;
