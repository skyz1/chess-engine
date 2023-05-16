import { Button, Dialog, DialogTitle, DialogContent } from '@mui/material';
import './pgn_parser.scss';
import './dialog.scss';
import { useState } from 'react';
import { useGameState } from 'renderer/context/gameState';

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

  const pgnMoves = {
    whiteMoves: gameState.squaresAttackedByWhite.map((square) => {
      return 'move:' + square.row + square.column;
    }),
    blackMoves: gameState.squaresAttackedByBlack.map((square) => {
      return square.row + square.column;
    }),
    boardState: gameState.boardState.map((row, rowNumber: number) => {
      return row.map((square, columnNumber: number) => {
        return square?.piece;
      });
    }),
  };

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

export default ExpButton;
