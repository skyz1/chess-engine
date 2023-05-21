import { Button, Dialog, DialogTitle, DialogContent } from '@mui/material';
import './pgn_parser.scss';
import './dialog.scss';
import { useState } from 'react';
import { useGameState } from 'renderer/context/gameState';
import { NextGameState, movePiece, possibleTargetSquares } from 'renderer/ChessLogic/chessLogic';
import { GameState, SquarePosition } from 'renderer/ChessLogic/gameState';

function ExpButton() {
  const { gameState } = useGameState();
  const [open, setOpen] = useState(false);
  const handleClickOption = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };

  return (
    <>
      <button type="button" className="expButton" onClick={handleClickOption}>
        export
      </button>
      <Dialog className="dialog" open={open} onClose={handleClose}>
        <DialogTitle>export things</DialogTitle>
        <DialogContent>
          <div className="dialog-content">
            <p>parsedHeader</p>
            <ParsePgn />
            <Button variant="outlined">copy</Button>
          </div>
        </DialogContent>
      </Dialog>{' '}
    </>
  );
}

function ParsePgn() {
  const { gameState } = useGameState();
  const date = new Date();
  const year = date.getFullYear();
  const month = date.getMonth();
  const dayOfMonth = date.getDate();
  const PgnHead = parsePgnToGame(pgnNote).pgnHeader;
  const PgnMoves = parsePgnToGame(pgnNote).pgnMoves;
  const PgnMovesArray = parsePgnToGame(pgnNote).pgnMovesArray;

  const head = {
    Event: 'Casual Game',
    Date: year + '.' + month + '.' + dayOfMonth,
    Round: '1',
    White: 'White Player',
    Black: 'Black Player',
    Result: '1-0',
  };

  return (
    <div className="dialog-content">
      <p>[Event "{head.Event}"]</p>
      <p>[Date "{head.Date}"]</p>
      <p>[Round "{head.Round}"]</p>
      <p>[White "{head.White}"]</p>
      <p>[Black "{head.Black}"]</p>
      <p>[Result "{head.Result}"]</p>
      <p>MOVES:</p>
      <p>{PgnHead}</p>
      <p>String: {PgnMoves}</p>
      <p>Array: {PgnMovesArray}</p>
    </div>
  );
}

const pgnNote =
  '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 ';

export function parsePgnToGame(pgn: string) {
  const { gameState } = useGameState();
  // slice pgn into header and moves
    if(pgn.includes('+')){
      pgn = pgn.replaceAll('+', '');
    }
    if(pgn.includes('#')){
      pgn = pgn.replaceAll('#', '');
    }
    if(pgn.includes('x')){
      pgn = pgn.replaceAll('x', '');
    }

  const pgnHeader = pgn.slice(0, pgn.indexOf('\n\n') + 1);
  let pgnMoves = pgn.slice(pgn.indexOf('1.'), pgn.length);

  const pgnMovesArray: string[] = [];
  for (let i = 0; i < pgnMoves.length; i++) {
    
    if (pgnMoves[i] === ' ' && pgnMoves[i + 3] === ' ') {
      pgnMovesArray.push(pgnMoves.slice(i + 1, i + 3) + ' ');
    }
    if (pgnMoves[i] === ' ' && pgnMoves[i + 2] === '.') {
      pgnMovesArray.pop();
    }
    if (pgnMoves[i] === ' ' && pgnMoves[i + 4] === ' ') {
      pgnMovesArray.push(pgnMoves.slice(i + 1, i + 4) + ' ');
    }
    if (pgnMoves[i] === ' ' && pgnMoves[i + 3] === '.') {
      pgnMovesArray.pop();
    }
    if (pgnMoves[i] === ' ' && pgnMoves[i + 5] === ' ') {
      pgnMovesArray.push(pgnMoves.slice(i + 1, i + 5) + ' ');
    }
    if (pgnMoves[i] === ' ' && pgnMoves[i + 4] === '.') {
      pgnMovesArray.pop();
    }
    if (
      pgnMoves[i] === ' ' &&
      pgnMoves[i + 6] === ' ' &&
      (pgnMoves[i + 3] === 'O' || typeof pgnMoves[i + 3] === 'number')
    ) {
      pgnMovesArray.push(pgnMoves.slice(i + 1, i + 6) + ' ');
    }
  }
  return { pgnHeader, pgnMoves, pgnMovesArray };
}

export function parsePgnToBoard(move: string, gameState: GameState) {
  let testedPiecePosition: SquarePosition = { row: 0, column: 0 };
  let targetPiecePosition: SquarePosition = { row: 0, column: 0 };
  let currentSquare: SquarePosition = { row: 0, column: 0 };
  let targetSquare: SquarePosition = { row: 0, column: 0 };
  let pieceID = '';
  let decidePiece = '';
  let nextState: NextGameState;
  let newPiece = '';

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
  }

  if (move.length === 5) {
      if (move[2] === '=') {
          boardMove = ' ' + parseCol(move[1]) + parseRow(move[0]) + move[3];
      } else {
          boardMove = move[0] + move[1] + parseCol(move[3]) + parseRow(move[2]);
          pieceID = move[0];
          targetPiecePosition = {
              row: parseInt(boardMove[2]),
              column: parseInt(boardMove[3]),
          };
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

                      if (boardMove.length === 4) {
                          newPiece = parsePiece(boardMove[3]);
                          nextState = movePiece(gameState, currentSquare, targetSquare);
                          return { nextState, newPiece };
                      }
                      nextState = movePiece(gameState, currentSquare, targetSquare);
                      return { nextState, newPiece };

                  }
              }
          }
          if (
              boardMove.length === 4 &&
              gameState.boardState[i][j].piece === parsePiece(pieceID)
          ) {
              testedPiecePosition = { row: parseRow(decidePiece), column: j };
              let possibleSquares = possibleTargetSquares(
                  gameState,
                  testedPiecePosition
              );
              for (let k = 0; k < possibleSquares.length; k++) {
                  let posRow = possibleSquares[k].row;
                  let posCol = possibleSquares[k].column;
                  let count = 0;
                  if (
                      posRow === targetPiecePosition.row &&
                      posCol === targetPiecePosition.column
                  ) {
                      count += 1;
                      if (count > 1) {
                          testedPiecePosition = { row: i, column: parseCol(decidePiece) };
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
                                  nextState = movePiece(gameState, currentSquare, targetSquare);
                                  return { nextState, newPiece };
                              }

                              currentSquare = {
                                  row: testedPiecePosition.row,
                                  column: testedPiecePosition.column,
                              };
                              targetSquare = { row: posRow, column: posCol };
                              nextState = movePiece(gameState, currentSquare, targetSquare);
                              return { nextState, newPiece };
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
                      nextState = movePiece(gameState, currentSquare, targetSquare);
                      return { nextState, newPiece };
                  }
              }
          }
          if (boardMove[0] === 'O' && gameState.boardState[i][j].piece === 'king') {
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
                      nextState = movePiece(gameState, currentSquare, targetSquare);
                      return { nextState, newPiece };
                  }
              }
          }
      }
  }
}


export default ExpButton;
