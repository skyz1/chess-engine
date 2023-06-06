import React, { SyntheticEvent, useEffect, useState } from 'react';
import { Box, IconButton, Tab, Tabs, TextField } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { DialogProps } from './ImportDialog';
import TabPanel from './TabPanel';
import BaseDialog from '../../Dialogs/BaseDialog';
import { useGameState } from '../../../context/gameState';
import { boardToFEN } from '../../../ChessLogic/parser/fen_parser';

function ExportDialog(props: DialogProps) {
  const { open, onClose } = props;
  const [tab, setTab] = useState(0);
  const [pgn, setPgn] = useState({
    Event: '',
    Date: '',
    Round: 0,
    White: '',
    Black: '',
    Result: '',
    Moves: '',
  });
  const [fen, setFen] = useState('');
  const { gameState } = useGameState();
  const pgnRef = React.useRef<HTMLInputElement>(null);
  const fenRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = date.getMonth();
    const dayOfMonth = date.getDate();

    let fenString = '';
    for (let i = 0; i < gameState.madeMoves.length; i += 2) {
      fenString += `${i / 2 + 1}. ${gameState.madeMoves[i]} ${
        gameState.madeMoves[i + 1] ? gameState.madeMoves[i + 1] : ''
      } `;
    }

    const PGN = {
      Event: '',
      Date: `${year}.${month}.${dayOfMonth}`,
      Round: gameState.fullMoves,
      White: '',
      Black: '',
      Result: '',
      Moves: fenString,
    };

    setPgn(PGN);
    setFen(boardToFEN(gameState));
  }, [gameState]);

  // TODO: Implement getPGN
  const getPGN = (): string => {
    return `[Event "${pgn.Event}"]\n[Date "${pgn.Date}"]\n[Round "${pgn.Round}"]\n[White "${pgn.White}"]\n[Black "${pgn.Black}"]\n[Result "${pgn.Result}"]\n\n${pgn.Moves}`;
  };

  // TODO: Implement getFEN
  const getFEN = (): string => {
    return fen;
  };

  const handleChange = (event: SyntheticEvent, newValue: number) => {
    setTab(newValue);
  };

  const handlePGNCopy = () => {
    if (pgnRef.current) {
      navigator.clipboard.writeText(pgnRef.current.value);
    }
  };
  const handleFENCopy = () => {
    if (fenRef.current) {
      navigator.clipboard.writeText(fenRef.current.value);
    }
  };

  return (
    <BaseDialog open={open} onClose={onClose}>
      <Box
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <Tabs
          value={tab}
          aria-label="basic tabs example"
          onChange={handleChange}
        >
          <Tab label="PGN" />
          <Tab label="FEN" />
        </Tabs>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <TabPanel value={tab} index={0}>
        <Box>
          <TextField
            label="Export PGN"
            value={getPGN()}
            multiline
            rows={4}
            inputRef={pgnRef}
            InputProps={{
              readOnly: true,
              endAdornment: (
                <IconButton>
                  <ContentCopyIcon onClick={handlePGNCopy} />
                </IconButton>
              ),
            }}
          />
        </Box>
      </TabPanel>
      <TabPanel value={tab} index={1}>
        <Box>
          <TextField
            label="Export FEN"
            value={getFEN()}
            multiline
            rows={4}
            inputRef={fenRef}
            InputProps={{
              readOnly: true,
              endAdornment: (
                <IconButton>
                  <ContentCopyIcon onClick={handleFENCopy} />
                </IconButton>
              ),
            }}
          />
        </Box>
      </TabPanel>
    </BaseDialog>
  );
}

export default ExportDialog;
