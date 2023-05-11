
import React from 'react';
import './button.scss';
 import { ParsePgnToGame } from 'renderer/Components/Chessboard/pgn_export/pgn_parser';
import { useGameState } from 'renderer/context/gameState';
import { NextGameState } from 'renderer/ChessLogic/chessLogic';

const pgnNote = '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 ';


export function ButtonFWDBWD() {
const [pointer, setPointer] = React.useState(0);

const PgnArray = ParsePgnToGame(pgnNote).pgnMovesArray;
const actualMove = PgnArray[pointer];
const clickFWD = () => {
    pointer == PgnArray.length - 1 ? setPointer(pointer) : setPointer(pointer + 1);
}
const clickBWD = () => {
   pointer == 0 ? setPointer(pointer) : setPointer(pointer - 1);
}
ParsePgnToBoard(actualMove);
   
    return(
        <div className='button'>
            <button className='buttonFWD' onClick={clickFWD}>FWD</button>
            <button className='buttonBWD' onClick={clickBWD}>BWD</button>
            <div className='moveSquare'><p>{actualMove}</p></div>
        </div>
    );
    

}

export function ParsePgnToBoard(move: string ){
    const { gameState, setGameState } = useGameState();
    const newBoard = gameState.boardState;
    


    let boardMove = null;
    const parseRow =(letter: string)=>{
        switch(letter){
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
    const parseCol =(number: string)=>{
        switch(number){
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
   if(move.length == 3){
     boardMove = ' ' + parseRow(move[0]) + parseCol(move[1]);
    }
   if(move.length == 4){
        boardMove = move[0] + parseRow(move[1]) + parseCol(move[2]);
    }
   if(move.length == 5){
        boardMove = move[0] + move[1] + parseRow(move[2]) + parseCol(move[3]);
    }

   if (boardMove === null){
        console.log('no move');
    }
    else if( boardMove[0] === ' '){
        newBoard[boardMove[1] as unknown as number][boardMove[2] as unknown as number].piece = 'pawn';
    }

    gameState.boardState = newBoard;

    let newGameState : NextGameState = {
        type : "no promotion",
        gameState : gameState
    }

    setGameState(newGameState);
    
    console.log('teststring: ' + move);
    console.log('teststring: ' + boardMove);  


    
}


export default ButtonFWDBWD;