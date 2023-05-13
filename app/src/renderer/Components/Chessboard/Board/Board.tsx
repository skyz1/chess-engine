import { useEffect, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { isCheckmate, isDraw } from 'renderer/ChessLogic/check';
import { boardToFEN } from 'renderer/ChessLogic/parser';
import BaseDialog from 'renderer/Components/Dialogs/BaseDialog';
import PromotionDialog from 'renderer/Components/Dialogs/PromotionDialog';
import {
  initialGameState,
  movePiece,
  possibleTargetSquares,
} from '../../../ChessLogic/chessLogic';
import { SquarePosition } from '../../../ChessLogic/gameState';
import { useGameState } from '../../../context/gameState';
import Square from '../Square/Square';
import './Board.scss';

import boardCoordinateImage from '../../../../../assets/Board-Markings.svg';
import {
  addMadeMove,
  promoteMadeMove,
} from '../../../ChessLogic/algebraicNotation';

function Board() {
  const { gameState, promotionOptions, setGameState } = useGameState();
  const [selectedSquare, setSelectedSquare] = useState<SquarePosition>();

  const [gameStateDialogTitle, setGameStateDialogTitle] = useState<string>();

  useEffect(() => {
    console.log(boardToFEN(gameState));

    if (isCheckmate(gameState)) {
      setGameStateDialogTitle(
        `Checkmate - ${
          gameState.currentPlayer === 'white' ? 'Black' : 'White'
        } wins the game!`
      );
      return;
    }

    const drawReason = isDraw(gameState);
    if (drawReason) {
      setGameStateDialogTitle(`${drawReason} - Draw!`);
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
      addMadeMove(gameState, selectedSquare, squarePosition);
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
            promoteMadeMove(gameState, piece);
            setGameState({
              type: 'no promotion',
              gameState: selectedGameState,
            });
          }
        }}
        currentPlayer={gameState.currentPlayer}
      />

      <BaseDialog
        open={!!gameStateDialogTitle}
        onClose={() => setGameStateDialogTitle(undefined)}
        title={gameStateDialogTitle ?? ''}
        onNewGame={() =>
          setGameState({ type: 'no promotion', gameState: initialGameState })
        }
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
