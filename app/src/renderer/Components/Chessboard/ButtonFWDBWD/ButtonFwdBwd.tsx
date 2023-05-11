/* eslint-disable no-plusplus */
/* eslint-disable no-unused-vars */
/* eslint-disable radix */
/* eslint-disable object-shorthand */
/* eslint-disable prefer-const */
/* eslint-disable prefer-template */
/* eslint-disable no-use-before-define */
/* eslint-disable react/button-has-type */
/* eslint-disable no-unused-expressions */
/* eslint-disable prettier/prettier */

import React from 'react';
import './button.scss';
import { ParsePgnToGame } from 'renderer/Components/Chessboard/pgn_export/pgn_parser';
import { useGameState } from 'renderer/context/gameState';
import { NextGameState, movePiece, possibleTargetSquares } from 'renderer/ChessLogic/chessLogic';
import { SquarePosition, SquareState } from 'renderer/ChessLogic/gameState';

const pgnNote = '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. d4 d5 2. exd5 Qxd5 3. Nc3 Qa5 ';


export function ButtonFWDBWD() {
  const [pointer, setPointer] = React.useState(0);
  const { gameState, setGameState } = useGameState();

  const PgnArray = ParsePgnToGame(pgnNote).pgnMovesArray;
  const actualMove = PgnArray[pointer];
   const updateGameState = ParsePgnToBoard(actualMove);
   console.log('updateGameState: ' + updateGameState.currentSquare);
  const clickFWD = () => {
    pointer === PgnArray.length - 1 ? setPointer(pointer) : setPointer(pointer + 1);
    console.log('currentSquare: ' + updateGameState.currentSquare);
    console.log('targetSquare: ' + updateGameState.targetSquare);
    console.log('gameState: ' + setGameState(movePiece(gameState, updateGameState.currentSquare, updateGameState.targetSquare)));






  }
  const clickBWD = () => {
    pointer === 0 ? setPointer(pointer) : setPointer(pointer - 1);
  }

  return (
    <div className='button'>
      <button className='buttonFWD' onClick={clickFWD}>FWD</button>
      <button className='buttonBWD' onClick={clickBWD}>BWD</button>
      <div className='moveSquare'><p>{actualMove}</p></div>
    </div>
  );


}

export function ParsePgnToBoard(move: string) {
  const { gameState, setGameState } = useGameState();
  let newBoard: SquareState[][];
  let  testetPiecePosition : SquarePosition = { row: 0, column: 0 };
  let  targetPiecePosition : SquarePosition = { row: 0, column: 0 };
  let currentSquare: SquarePosition = { row: 0, column: 0 };
  let targetSquare: SquarePosition = { row: 0, column: 0 };


  let boardMove = null;
  const parseRow = (letter: string) => {
    switch (letter) {
      case 'a': return 0;
      case 'b': return 1;
      case 'c': return 2;
      case 'd': return 3;
      case 'e': return 4;
      case 'f': return 5;
      case 'g': return 6;
      case 'h': return 7;
      default: return null;
    }
  }
  const parseCol = (number: string) => {
    switch (number) {
      case '1': return 7;
      case '2': return 6;
      case '3': return 5;
      case '4': return 4;
      case '5': return 3;
      case '6': return 2;
      case '7': return 1;
      case '8': return 0;
      default: return null;
    }
  }
  if (move.length === 3) {
    boardMove = ' ' + parseCol(move[1]) + parseRow(move[0]);
  }
  if (move.length === 4) {
    boardMove = move[0] + parseRow(move[1]) + parseCol(move[2]);
  }
  if (move.length === 5) {
    boardMove = move[0] + move[1] + parseRow(move[2]) + parseCol(move[3]);
  }

  if (boardMove === null) {
    console.log('no move');
  }
  else if (boardMove[0] === ' ') {
    targetPiecePosition = { row: parseInt(boardMove[1]), column: parseInt(boardMove[2]) };
    // newBoard[parseInt(boardMove[1])][parseInt(boardMove[2])].piece = 'pawn';
  }

  // gameState.boardState = newBoard;

  // const newGameState: NextGameState = {
  //   type: "no promotion",
  //   gameState: gameState
  // }

  for( let i = 0; i < gameState.boardState.length; i++) {
    for( let j = 0; j < gameState.boardState[i].length; j++) {
      // console.log(gameState.boardState[i][j].piece);
      if (gameState.boardState[i][j].piece === 'pawn') {
        testetPiecePosition = { row: i, column: j };
        for( let k = 0; k < possibleTargetSquares(gameState, testetPiecePosition).length; k++) {
        let posRow = possibleTargetSquares(gameState, testetPiecePosition)[k].row;
        let posCol = possibleTargetSquares(gameState, testetPiecePosition)[k].column;
        // console.log('row + column' + possibleTargetSquares(gameState, testetPiecePosition)[0], possibleTargetSquares(gameState, testetPiecePosition)[0]);
         console.log('possible targets: ' + possibleTargetSquares(gameState, testetPiecePosition)[k].row + possibleTargetSquares(gameState, testetPiecePosition)[k].column);
        if(posRow === targetPiecePosition.row && posCol === targetPiecePosition.column) {
          console.log('success: ' + possibleTargetSquares(gameState, testetPiecePosition)[k].row + possibleTargetSquares(gameState, testetPiecePosition)[k].column + targetPiecePosition.row + targetPiecePosition.column);
          // gameState.boardState[parseInt(boardMove[1])][parseInt(boardMove[2])].piece = 'pawn';
          // movePiece(gameState, testetPiecePosition, targetPiecePosition);
          currentSquare =  { row: posRow, column: posCol };
          targetSquare =  { row: targetPiecePosition.row, column: targetPiecePosition.column };
          return { currentSquare, targetSquare };
        }
      }
          // gameState.boardState[parseInt(boardMove[1])][parseInt(boardMove[2])].piece = 'pawn';
          // gameState.boardState[i][j].piece = null;
        }

      }

  }
  console.log('teststring: ' + move);
  console.log('teststring: ' + boardMove);

  // return gameState;
  // setGameState(newGameState);
  return { currentSquare, targetSquare };

}


export default ButtonFWDBWD;