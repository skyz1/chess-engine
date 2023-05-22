import { useEffect, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { isDraw } from 'renderer/ChessLogic/check';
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
import NewGameDialog from 'renderer/Components/Dialogs/NewGameDialog';
import EngineControl from '../EngineControl';
import { usePlayerInfoState } from 'renderer/context/playerInfoState';

function Board() {
  const { gameState, promotionOptions, setGameState, outcome } = useGameState();
  const { playerInfoState, setPlayerInfoState } = usePlayerInfoState();
  const [selectedSquare, setSelectedSquare] = useState<SquarePosition>();

  const [newGameDialogOpen, setNewGameDialogOpen] = useState<boolean>(true);

  const [gameStateDialogTitle, setGameStateDialogTitle] = useState<string>();

  useEffect(() => {
    if (outcome) {
      if (outcome === 'black' || outcome === 'white') {
        setGameStateDialogTitle(
          `Checkmate - ${
            outcome === 'white' ? 'White' : 'Black'
          } wins the game!`
        );
      } else {
        const drawReason = isDraw(gameState);
        if (drawReason) {
          setGameStateDialogTitle(`${drawReason} - Draw!`);
        }
      }
    }
  }, [outcome]);

  const targetSquares = selectedSquare
    ? possibleTargetSquares(gameState, selectedSquare)
    : [];

  // TODO: Handle events
  const onSquareClicked = (squarePosition: SquarePosition) => {
    if (
      outcome ||
      squarePosition === selectedSquare ||
      (playerInfoState.player1.type === 'engine' &&
        playerInfoState.player1.color === gameState.currentPlayer) ||
      (playerInfoState.player2.type === 'engine' &&
        playerInfoState.player2.color === gameState.currentPlayer)
    ) {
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
      <NewGameDialog open={newGameDialogOpen} setOpen={setNewGameDialogOpen} />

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
        open={!!gameStateDialogTitle}
        onClose={() => setGameStateDialogTitle(undefined)}
        title={gameStateDialogTitle ?? ''}
        onNewGame={() => {
          setGameState({ type: 'no promotion', gameState: initialGameState });
        }}
      />

      {(playerInfoState.player1.type === 'engine' ||
        playerInfoState.player2.type === 'engine') && <EngineControl />}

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
                  row={rowNumber}
                  column={columnNumber}
                  piece={square}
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
