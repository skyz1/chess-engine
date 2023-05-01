import { useEffect, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import PromotionDialog from 'renderer/Components/Dialogs/PromotionDialog';
import { isCheck, isCheckmate, isStalemate } from 'renderer/ChessLogic/check';
import BaseDialog from 'renderer/Components/Dialogs/BaseDialog';
import {
  movePiece,
  possibleTargetSquares,
} from '../../../ChessLogic/chessLogic';
import { SquarePosition } from '../../../ChessLogic/gameState';
import { useGameState } from '../../../context/gameState';
import Square from '../Square/Square';
import './Board.scss';

import boardCoordinateImage from '../../../../../assets/Board-Markings.svg';

function Board() {
  const { gameState, promotionOptions, setGameState } = useGameState();
  const [selectedSquare, setSelectedSquare] = useState<SquarePosition>();

  const [gameStateDialogOpen, setGameStateDialogOpen] =
    useState<boolean>(false);
  const [gameStateDialogTitle, setGameStateDialogTitle] = useState<string>('');

  useEffect(() => {
    if (isCheck(gameState)) {
      // do nothing
    }

    if (isCheckmate(gameState)) {
      setGameStateDialogOpen(true);
      setGameStateDialogTitle(
        `Schachmatt - ${
          gameState.currentPlayer === 'white' ? 'Schwarz' : 'Weiß'
        } hat gewonnen!`
      );
      return;
    }

    // if (isDraw(gameState)) {
    //   // TODO: Proper view
    //   return <div>Draw</div>;
    // }

    if (isStalemate(gameState)) {
      setGameStateDialogOpen(true);
      setGameStateDialogTitle('Patt - Unentschieden!  ');
    }
  }, [gameState]);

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
  return (
    <>
      <PromotionDialog
        open={!!promotionOptions}
        onPieceSelected={(piece) => {
          const selectedGameState = promotionOptions?.[piece];
          if (selectedGameState) {
            setGameState({
              type: 'no promotion',
              gameState: selectedGameState,
            });
          }
        }}
        currentPlayer={gameState.currentPlayer}
      />

      <BaseDialog
        open={gameStateDialogOpen}
        onClose={() => setGameStateDialogOpen(false)}
        title={gameStateDialogTitle}
      />

      <DndProvider backend={HTML5Backend}>
        <div className="board chess_grid">
          {
            // insert 64 divs with alternating background colors
            Array.from({ length: 64 }, (_, index) => (
              <div
                key={index}
                className={`board_background_square ${
                  (index + Math.floor(index / 8)) % 2 === 0 ? 'light' : 'dark'
                }`}
                style={{
                  gridRow: Math.floor(Math.floor(index / 8)) + 1,
                  gridColumn: (index % 8) + 1,
                }}
              />
            ))
          }
          <img
            className="board_coordinates"
            src={boardCoordinateImage}
            alt=""
            draggable="false"
          />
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
                    setSelectedSquare({
                      row: rowNumber,
                      column: columnNumber,
                    })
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
    </>
  );
}

export default Board;
