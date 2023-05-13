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

import React, { useState } from 'react';
import './button.scss';
import { ParsePgnToGame } from 'renderer/Components/Chessboard/pgn_export/pgn_parser';
import { useGameState } from 'renderer/context/gameState';
import { NextGameState, movePiece, possibleTargetSquares } from 'renderer/ChessLogic/chessLogic';
import { GameState, SquarePosition, SquareState } from 'renderer/ChessLogic/gameState';
import Board from '../Board/Board';
import Square from '../Square/Square';


const pgnNote = '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 ';


export function ButtonFWDBWD() {
    const [pointer, setPointer] = React.useState(0);
    const { gameState, setGameState } = useGameState();
    const PgnArray = ParsePgnToGame(pgnNote).pgnMovesArray;
    const actualMove = PgnArray[pointer];
    const moveView = () => {
        if(pointer === 0){
            return PgnArray[pointer];
        }
        else{
            return PgnArray[pointer - 1];
        }
    }
    
    const clickFWD = () => {
        pointer === PgnArray.length - 1 ? setPointer(pointer) : setPointer(pointer + 1);
        let updateBoard = parsePgnToBoard(actualMove, gameState);
        if(updateBoard === undefined){
            return;
        }
        setGameState(parsePgnToBoard(actualMove, gameState)!);
    }

    const clickBWD = () => {
        pointer === 0 ? setPointer(pointer) : setPointer(pointer - 1);
    }

    return (
        <div className='button'>
            <button className='buttonBWD' onClick={clickBWD}>BWD</button>
            <button className='buttonFWD' onClick={clickFWD}>FWD</button>
            <div className='moveSquare'>{moveView()}</div>
        </div>
    );


}

export function parsePgnToBoard(move: string, gameState: GameState) {
    let newBoard: SquareState[][];
    let testetPiecePosition: SquarePosition = { row: 0, column: 0 };
    let targetPiecePosition: SquarePosition = { row: 0, column: 0 };
    let currentSquare: SquarePosition = { row: 0, column: 0 };
    let targetSquare: SquarePosition = { row: 0, column: 0 };
    let pieceID = '';

    let boardMove = '';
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
            default: return 0;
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
            default: return 0;
        }
    }

    const parsePiece = (piece: string) => {
        switch (piece) {
            case 'K': return 'king';
            case 'Q': return 'queen';
            case 'R': return 'rook';
            case 'B': return 'bishop';
            case 'N': return 'knight';
            default: return 'pawn';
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
        pieceID = move[0];
    }

    if (boardMove[0] === ' ') {
        targetPiecePosition = { row: parseInt(boardMove[1]), column: parseInt(boardMove[2]) };
    }
    if(boardMove[1] === 'x'){
        targetPiecePosition = { row: parseInt(boardMove[2]), column: parseInt(boardMove[3]) };
    }

    for (let i = 0; i < gameState.boardState.length; i++) {
        for (let j = 0; j < gameState.boardState[i].length; j++) {
            if (gameState.boardState[i][j].piece === 'pawn' && boardMove[0] === ' ') {
                testetPiecePosition = { row: i, column: j };
                for (let k = 0; k < possibleTargetSquares(gameState, testetPiecePosition).length; k++) {
                    let posRow = possibleTargetSquares(gameState, testetPiecePosition)[k].row;
                    let posCol = possibleTargetSquares(gameState, testetPiecePosition)[k].column;
                    if (posRow === targetPiecePosition.row && posCol === targetPiecePosition.column) {
                           currentSquare =  { row: testetPiecePosition.row, column: testetPiecePosition.column };
                           targetSquare =  { row: posRow, column: posCol };
                           return movePiece(gameState, currentSquare, targetSquare);
                    }
                    
                }
                
            }
            if(boardMove[1] === 'x' && boardMove[0] === pieceID && gameState.boardState[i][j].piece === parsePiece(pieceID)){
                    testetPiecePosition = { row: i, column: j };
                    console.log('length: ' + possibleTargetSquares(gameState, testetPiecePosition).length)
                    for (let k = 0; k < possibleTargetSquares(gameState, testetPiecePosition).length; k++) {
                        let posRow = possibleTargetSquares(gameState, testetPiecePosition)[k].row;
                        let posCol = possibleTargetSquares(gameState, testetPiecePosition)[k].column;
                        console.log('teststring: ' + posRow + posCol + ' ' + targetPiecePosition.row + targetPiecePosition.column)
                        if (posRow === targetPiecePosition.row && posCol === targetPiecePosition.column) {
                               currentSquare =  { row: testetPiecePosition.row, column: testetPiecePosition.column };
                               targetSquare =  { row: posRow, column: posCol };
                               return movePiece(gameState, currentSquare, targetSquare);
                        }
                }
            }
        }
    }
    console.log('teststring: ' + move);
    console.log('teststring: ' + boardMove);
}


export default ButtonFWDBWD;