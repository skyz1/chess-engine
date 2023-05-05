
import { Button, Dialog } from '@mui/material';
import './pgn_parser.scss';
import './dialog.scss';
import React from 'react';
import { DialogTitle } from '@mui/material';
import { DialogContent } from '@mui/material';

type PgnHeader = {
  Event: 'Casual Game',
  Site: 'Berlin GER',
  Date: '2019.01.01',
  Round: '1',
  White: 'White Player',
  Black: 'Black Player',
  Result: '1-0',
} 

const PgnMoves = {
moves: '...'
}

function ExpButton() {
  const [open, setOpen] = React.useState(false);
  const handleClickOption = () => {
    setOpen(true);
  }
  const handleClose = () => {
    setOpen(false);
  }




    return(
        <><button className='expButton' onClick={handleClickOption}>export</button>
        <Dialog className='dialog' open={open} onClose={handleClose} >
        <DialogTitle>export things</DialogTitle>
        <DialogContent>
          <div className='dialog-content'>
            <p>parsedHeader</p>
            <ParsePgn />
            <p>moves</p>
            </div>
            <Button variant='outlined'>copy</Button>
            </DialogContent>
            </Dialog> </>
    );
}

export function ParsePgn() {
  // get actual date
  const date = new Date();
  const year = date.getFullYear();
  const month = date.getMonth();
  const dayOfMonth = date.getDate();

 const head = {
    Event: 'Casual Game',
    Date: year+'.'+month+'.'+dayOfMonth,
    Round: '1',
    White: 'White Player',
    Black: 'Black Player',
    Result: '1-0',
}
  return(
    <div>
      <p>[Event "{head.Event}"]</p>
      <p>[Date "{head.Date}"]</p>
      <p>[Round "{head.Round}"]</p>
      <p>[White "{head.White}"]</p>
      <p>[Black "{head.Black}"]</p>
      <p>[Result "{head.Result}"]</p>
    </div>
  )
}

export default ExpButton;


