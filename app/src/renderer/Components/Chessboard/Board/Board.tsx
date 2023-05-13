import { useEffect, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { isCheckmate, isDraw } from 'renderer/ChessLogic/check';
import BaseDialog from 'renderer/Components/Dialogs/BaseDialog';
import PromotionDialog from 'renderer/Components/Dialogs/PromotionDialog';
import {
  cloneGameState,
  initialGameState,
  movePiece,
  possibleTargetSquares,
} from '../../../ChessLogic/chessLogic';
import { GameState, SquarePosition } from '../../../ChessLogic/gameState';
import { useGameState } from '../../../context/gameState';
import Square from '../Square/Square';
import './Board.scss';

import boardCoordinateImage from '../../../../../assets/Board-Markings.svg';
import parseFen, {
  boardToFEN,
  fieldToSquare,
} from 'renderer/ChessLogic/parser';

function Board() {
  const { gameState, promotionOptions, setGameState } = useGameState();
  const [selectedSquare, setSelectedSquare] = useState<SquarePosition>();

  const [gameStateDialogTitle, setGameStateDialogTitle] = useState<string>();

  const [enginePath, setEnginePath] = useState<string>('');
  const [engineStarted, setEngineStarted] = useState<boolean>(false);
  const [waitingForEngine, setWaitingForEngine] = useState<boolean>(false);

  const handleChooseEngine = () => {
    // console.log(window.electron);

    window.electron.ipcRenderer.sendMessage('open-file-dialog', ['ping']);

    window.electron.ipcRenderer.on('selected-file', (filePath) => {
      setEnginePath(filePath as string);
    });
  };

  useEffect(() => {
    if (selectedSquare) {
      setSelectedSquare(undefined);
    }
  }, [gameState.currentPlayer]);

  useEffect(() => {
    if (enginePath !== '') {
      window.electron.ipcRenderer.on('uci-engine-output', (event) => {
        // if event includes 'bestmove' then parse it and make the move
        if (event.indexOf('bestmove') !== -1) {
          const bestMove = event.split('bestmove ')[1].split(' ')[0];

          console.log(bestMove);

          if (bestMove.length === 5) {
            const from = bestMove.slice(0, 2);
            const to = bestMove.slice(2, 4);
            const pieceFirstLetter = bestMove.slice(4, 5);
            const fromPosition = fieldToSquare(from);
            const toPosition = fieldToSquare(to);

            const piece = {
              q: 'queen',
              r: 'rook',
              b: 'bishop',
              n: 'knight',
            };

            const newGameState = movePiece(gameState, fromPosition, toPosition);

            newGameState.type = 'no promotion';

            console.log(newGameState);

            // newGameState.gameState.boardState[toPosition.row][
            //   toPosition.column
            // ].piece = piece[pieceFirstLetter];

            // console.log(
            //   'after move:',
            //   newGameState.gameState.boardState[toPosition.row][
            //     toPosition.column
            //   ].piece
            // );

            setGameState({
              type: 'no promotion',
              gameState: newGameState[piece[pieceFirstLetter]],
            });

            setWaitingForEngine(false);

            return;
          }

          const from = bestMove.slice(0, 2);
          const to = bestMove.slice(2, 4);
          const fromPosition = fieldToSquare(from);
          const toPosition = fieldToSquare(to);

          const newGameState = movePiece(gameState, fromPosition, toPosition);

          setGameState(newGameState);

          setWaitingForEngine(false);
        }
      });

      // if (engineStarted && !waitingForEngine) {
      //   window.electron.ipcRenderer.sendMessage('uci-engine-command', [
      //     `position fen ${boardToFEN(gameState)}`,
      //     'go movetime 1000',
      //   ]);

      //   setWaitingForEngine(true);
      // }
    }

    // remove all listeners when component unmounts
    return () => {
      window.electron.ipcRenderer.removeAllListeners('uci-engine-output');
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enginePath, gameState, engineStarted]);

  const startEngine = () => {
    window.electron.ipcRenderer.sendMessage('start-uci-engine', [enginePath]);

    window.electron.ipcRenderer.sendMessage('uci-engine-command', [
      'uci',
      'isready',
      'ucinewgame',
      'position startpos',
      // 'go movetime 1000',
    ]);

    setEngineStarted(true);
  };

  const stopEngine = () => {
    window.electron.ipcRenderer.sendMessage('uci-engine-command', ['stop']);
    setEngineStarted(false);
    setWaitingForEngine(false);
  };

  const getBestMoveForPosition = () => {
    setWaitingForEngine(true);
    console.log(boardToFEN(gameState));

    window.electron.ipcRenderer.sendMessage('uci-engine-command', [
      `position fen ${boardToFEN(gameState)}`,
      'go movetime 1000',
    ]);
  };

  useEffect(() => {
    if (isCheckmate(gameState)) {
      stopEngine();
      setGameStateDialogTitle(
        `Checkmate - ${
          gameState.currentPlayer === 'white' ? 'Black' : 'White'
        } wins the game!`
      );
      return;
    }

    const drawReason = isDraw(gameState);
    if (drawReason) {
      stopEngine();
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
        open={!!gameStateDialogTitle}
        onClose={() => setGameStateDialogTitle(undefined)}
        title={gameStateDialogTitle ?? ''}
        onNewGame={() =>
          setGameState({ type: 'no promotion', gameState: initialGameState })
        }
      />

      <button type="button" onClick={handleChooseEngine}>
        Choose Engine
      </button>
      <button
        type="button"
        onClick={startEngine}
        disabled={enginePath === '' || engineStarted === true}
      >
        Start Engine
      </button>
      <button
        type="button"
        onClick={() => {
          setGameState({
            type: 'no promotion',
            gameState: parseFen(
              'rnbqkbnr/2pp1ppp/1p2p3/8/4P1Q1/2N5/1pPP1PPP/2B1KBNR b Kkq - 1 1'
            ),
          });
        }}
      >
        set board to promotion position
      </button>
      <button
        type="button"
        onClick={getBestMoveForPosition}
        disabled={
          enginePath === '' ||
          engineStarted === false ||
          waitingForEngine === true
        }
      >
        Get Best Move
      </button>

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
