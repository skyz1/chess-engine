import { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import {
  isCheckmate,
  isDraw,
  isStalemate,
  movePiece,
  possibleTargetSquares,
} from '../../../ChessLogic/chessLogic';
import { SquarePosition } from '../../../ChessLogic/gameState';
import './Board.scss';
import Square from '../Square/Square';
import { useGameState } from '../../../context/gameState';

import boardCoordinateImage from '../../../../../assets/Board-Markings.svg';

function Board() {
  const { gameState, setGameState } = useGameState();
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
    if (squarePosition === selectedSquare) {
      return;
    }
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
    <DndProvider backend={HTML5Backend}>
      <div className="board chess_grid">
        <div className="board_background chess_grid">
          {
            // insert 64 divs with alternating background colors
            Array.from({ length: 64 }, (_, index) => (
              <div
                key={index}
                className={`board_background_square ${
                  (index + Math.floor(index / 8)) % 2 === 0 ? 'light' : 'dark'
                }`}
              />
            ))
          }
          <img
            className="board_coordinates"
            src={boardCoordinateImage}
            alt=""
          />
        </div>
        {gameState.boardState.map((row, rowNumber: number) => {
          return row.map((square, columnNumber: number) => {
            return (
              <Square
                key={`${rowNumber}${columnNumber}`}
                selected={
                  selectedSquare?.row === rowNumber &&
                  selectedSquare?.column === columnNumber &&
                  square?.piece !== 'none'
                }
                movable={targetSquares.some(
                  (position) =>
                    position.row === rowNumber &&
                    position.column === columnNumber
                )}
                char={String.fromCharCode(97 + columnNumber)}
                row={rowNumber}
                column={columnNumber}
                selectedSquare={selectedSquare}
                targetSquares={targetSquares}
                piece={square}
                setSelectedSquare={() =>
                  setSelectedSquare({ row: rowNumber, column: columnNumber })
                }
                onClick={() =>
                  onSquareClicked({ row: rowNumber, column: columnNumber })
                }
              />
            );
          });
        })}
      </div>
    </DndProvider>
  );
}

export default Board;
