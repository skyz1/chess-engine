
import React from 'react';
import './button.scss';
 import { ParsePgnToGame } from 'renderer/Components/Chessboard/pgn_export/pgn_parser';

const pgnNote = '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. e4 d5 2. exd5 Qxd5 ';


function ButtonFWDBWD() {
const [pointer, setPointer] = React.useState(0);
const PgnArray = ParsePgnToGame(pgnNote).pgnMovesArray;
var actualMove = PgnArray[pointer];
const clickFWD = () => {
    setPointer(pointer + 1);
}
const clickBWD = () => {
    setPointer(pointer - 1);
}

console.log('act move: ' + actualMove + ' pointer: ' + pointer);

    return(
        <div className='button'>
            <button className='buttonFWD' onClick={clickFWD}>FWD</button>
            <button className='buttonBWD' onClick={clickBWD}>BWD</button>
            <div className='moveSquare'><p>{actualMove}</p></div>
            
        </div>
    );
}

export default ButtonFWDBWD;