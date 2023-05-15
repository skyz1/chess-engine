/* eslint-disable */

import { useState } from 'react';
import './button.scss';
import { parsePgnToGame } from 'renderer/Components/Chessboard/pgn_export/pgn_parser';
import { useGameState } from 'renderer/context/gameState';
import {
  NextGameState,
  movePiece,
  possibleTargetSquares,
} from 'renderer/ChessLogic/chessLogic';
import {
  GameState,
  SquarePosition,
  SquareState,
} from 'renderer/ChessLogic/gameState';

const pgnNote =
  '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 c6 5. Nf3 Bf5 6. Bd3 Bxd3 7. Qxd3 e6 8. O-O Nf6 9. Bg5 Nbd7 10. Ne5 Qc7 11. Ne2 Nxe5 12. dxe5 Qxe5 13. Bxf6 gxf6 14. Rfe1 Bd6 15. Ng3 Qd5 16. Rad1 Qxd3 17. Rxd3 O-O-O 18. Red1 Be7 20. Rxd3 Rd8 21. Rh3 f5/';

export function ButtonFWDBWD() {
  const [pointer, setPointer] = useState(0);
  const { gameState, setGameState } = useGameState();
  const PgnArray = parsePgnToGame(pgnNote).pgnMovesArray;
  const actualMove = PgnArray[pointer];
  const moveView = () => {
    if (pointer === 0) {
      return PgnArray[pointer];
    } else {
      return PgnArray[pointer - 1];
    }
  };

  const clickFWD = () => {
    pointer === PgnArray.length - 1
      ? setPointer(pointer)
      : setPointer(pointer + 1);
    let updateBoard = parsePgnToBoard(actualMove, gameState);
    if (updateBoard === undefined) {
      return;
    }
    setGameState(updateBoard);
  };

  const clickBWD = () => {
    pointer === 0 ? setPointer(pointer) : setPointer(pointer - 1);
  };

  return (
    <div className="button">
      <button className="buttonBWD" onClick={clickBWD}>
        BWD
      </button>
      <button className="buttonFWD" onClick={clickFWD}>
        FWD
      </button>
      <div className="moveSquare">{moveView()}</div>
    </div>
  );
}

export function parsePgnToBoard(move: string, gameState: GameState) {
  let newBoard: SquareState[][];
  let testedPiecePosition: SquarePosition = { row: 0, column: 0 };
  let targetPiecePosition: SquarePosition = { row: 0, column: 0 };
  let currentSquare: SquarePosition = { row: 0, column: 0 };
  let targetSquare: SquarePosition = { row: 0, column: 0 };
  let pieceID = '';
  let decidePiece = '';

  console.log("move: ", move);


  let boardMove = '';
  const parseRow = (letter: string) => {
    switch (letter) {
      case 'a':
        return 0;
      case 'b':
        return 1;
      case 'c':
        return 2;
      case 'd':
        return 3;
      case 'e':
        return 4;
      case 'f':
        return 5;
      case 'g':
        return 6;
      case 'h':
        return 7;
      default:
        return 0;
    }
  };

  const parseCol = (number: string) => {
    switch (number) {
      case '1':
        return 7;
      case '2':
        return 6;
      case '3':
        return 5;
      case '4':
        return 4;
      case '5':
        return 3;
      case '6':
        return 2;
      case '7':
        return 1;
      case '8':
        return 0;
      default:
        return 0;
    }
  };

  const parsePiece = (piece: string) => {
    switch (piece) {
      case 'K':
        return 'king';
      case 'Q':
        return 'queen';
      case 'R':
        return 'rook';
      case 'B':
        return 'bishop';
      case 'N':
        return 'knight';
      default:
        return 'pawn';
    }
  };

  if (move.length === 3) {
    boardMove = ' ' + parseCol(move[1]) + parseRow(move[0]);
  }

  if (move.length === 4) {
    boardMove = move[0] + parseCol(move[2]) + parseRow(move[1]);
    pieceID = move[0];
    targetPiecePosition = {
      row: parseInt(boardMove[1]),
      column: parseInt(boardMove[2]),
    };
    if (move[1] !== 'x') {
      decidePiece = move[1];
    }
  }

  if (move.length === 5) {
    boardMove = move[0] + move[1] + parseCol(move[3]) + parseRow(move[2]);
    pieceID = move[0];
    targetPiecePosition = {
      row: parseInt(boardMove[2]),
      column: parseInt(boardMove[3]),
    };
  }

  if (move.length === 6) {
    boardMove =
      move[0] + move[1] + move[2] + parseCol(move[4]) + parseRow(move[3]);
    pieceID = move[0];
  }

  if (boardMove[0] === ' ') {
    targetPiecePosition = {
      row: parseInt(boardMove[1]),
      column: parseInt(boardMove[2]),
    };
  }

  if (boardMove[1] === 'x') {
    targetPiecePosition = {
      row: parseInt(boardMove[2]),
      column: parseInt(boardMove[3]),
    };
  }

  if (boardMove[0] === 'O' && boardMove.length === 3) {
    gameState.currentPlayer === 'white'
      ? (targetPiecePosition = { row: 7, column: 6 })
      : (targetPiecePosition = { row: 0, column: 6 });
  }

  if (boardMove[0] === 'O' && boardMove.length === 5) {
    gameState.currentPlayer === 'white'
      ? (targetPiecePosition = { row: 7, column: 2 })
      : (targetPiecePosition = { row: 0, column: 2 });
  }

  console.log('teststring move: ' + move);
  console.log('teststring boardMove: ' + boardMove);

  for (let i = 0; i < gameState.boardState.length; i++) {
    for (let j = 0; j < gameState.boardState[i].length; j++) {
      if (gameState.boardState[i][j].piece === 'pawn' && boardMove[0] === ' ') {
        testedPiecePosition = { row: i, column: j };
        let possibleSquares = possibleTargetSquares(
          gameState,
          testedPiecePosition
        );
        for (let k = 0; k < possibleSquares.length; k++) {
          let posRow = possibleSquares[k].row;
          let posCol = possibleSquares[k].column;
          if (
            posRow === targetPiecePosition.row &&
            posCol === targetPiecePosition.column
          ) {
            currentSquare = {
              row: testedPiecePosition.row,
              column: testedPiecePosition.column,
            };
            targetSquare = { row: posRow, column: posCol };
            return movePiece(gameState, currentSquare, targetSquare);
          }
        }
      }
      if (
        boardMove.length === 4 &&
        gameState.boardState[i][j].piece === parsePiece(pieceID)
      ) {
        if (boardMove[1] === 'x') {
          testedPiecePosition = { row: i, column: j };
          let possibleSquares = possibleTargetSquares(
            gameState,
            testedPiecePosition
          );
          for (let k = 0; k < possibleSquares.length; k++) {
            let posRow = possibleSquares[k].row;
            let posCol = possibleSquares[k].column;
            if (
              posRow === targetPiecePosition.row &&
              posCol === targetPiecePosition.column
            ) {
              currentSquare = {
                row: testedPiecePosition.row,
                column: testedPiecePosition.column,
              };
              targetSquare = { row: posRow, column: posCol };
              return movePiece(gameState, currentSquare, targetSquare);
            }
          }
        } else {
          testedPiecePosition = { row: parseRow(decidePiece), column: j };
          //console.log('test');
          let possibleSquares = possibleTargetSquares(
            gameState,
            testedPiecePosition
          );
          for (let k = 0; k < possibleSquares.length; k++) {
            let posRow = possibleSquares[k].row;
            let posCol = possibleSquares[k].column;
            // console.log('teststring: ' + posRow + posCol + ' ' + targetPiecePosition.row + targetPiecePosition.column)
            // console.log('piece' + gameState.boardState[i][j].piece);
            let count = 0;
            if (
              posRow === targetPiecePosition.row &&
              posCol === targetPiecePosition.column
            ) {
              count += 1;
              // console.log('count: ' + count);
              if (count > 1) {
                testedPiecePosition = { row: i, column: parseCol(decidePiece) };
                // console.log('test');
                let possibleSquares = possibleTargetSquares(
                  gameState,
                  testedPiecePosition
                );
                for (let k = 0; k < possibleSquares.length; k++) {
                  posRow = possibleSquares[k].row;
                  posCol = possibleSquares[k].column;
                  if (
                    posRow === targetPiecePosition.row &&
                    posCol === targetPiecePosition.column
                  ) {
                    currentSquare = {
                      row: testedPiecePosition.row,
                      column: testedPiecePosition.column,
                    };
                    targetSquare = { row: posRow, column: posCol };
                    return movePiece(gameState, currentSquare, targetSquare);
                  }
                  currentSquare = {
                    row: testedPiecePosition.row,
                    column: testedPiecePosition.column,
                  };
                  targetSquare = { row: posRow, column: posCol };
                  return movePiece(gameState, currentSquare, targetSquare);
                }
              }
            }
          }
        }
      }
      if (
        boardMove[0] === pieceID &&
        gameState.boardState[i][j].piece === parsePiece(pieceID)
      ) {
        testedPiecePosition = { row: i, column: j };
        // console.log('length: ' + possibleTargetSquares(gameState, testedPiecePosition).length)
        // console.log('piece: ' + gameState.boardState[i][j].piece + ' ' + parsePiece(pieceID));
        let possibleSquares = possibleTargetSquares(
          gameState,
          testedPiecePosition
        );
        for (let k = 0; k < possibleSquares.length; k++) {
          let posRow = possibleSquares[k].row;
          let posCol = possibleSquares[k].column;
          // console.log('teststring: ' + posRow + posCol + ' ' + targetPiecePosition.row + targetPiecePosition.column)
          if (
            posRow === targetPiecePosition.row &&
            posCol === targetPiecePosition.column
          ) {
            currentSquare = {
              row: testedPiecePosition.row,
              column: testedPiecePosition.column,
            };
            targetSquare = { row: posRow, column: posCol };
            return movePiece(gameState, currentSquare, targetSquare);
          }
        }
      }
      if (boardMove[0] === 'O' && gameState.boardState[i][j].piece === 'king') {
        testedPiecePosition = { row: i, column: j };
        let possibleSquares = possibleTargetSquares(
          gameState,
          testedPiecePosition
        );
        console.log('length: ' + possibleSquares.length);
        console.log('piece: ' + gameState.boardState[i][j].piece);
        console;
        for (let k = 0; k < possibleSquares.length; k++) {
          let posRow = possibleSquares[k].row;
          let posCol = possibleSquares[k].column;
          console.log(
            'teststring: ' +
              posRow +
              posCol +
              ' ' +
              targetPiecePosition.row +
              targetPiecePosition.column
          );
          if (
            posRow === targetPiecePosition.row &&
            posCol === targetPiecePosition.column
          ) {
            currentSquare = {
              row: testedPiecePosition.row,
              column: testedPiecePosition.column,
            };
            targetSquare = { row: posRow, column: posCol };
            return movePiece(gameState, currentSquare, targetSquare);
          }
        }
      }
    }
  }
}

export default ButtonFWDBWD;
