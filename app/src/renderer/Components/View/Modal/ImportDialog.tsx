import {
  Tab,
  Tabs,
  Box,
  TextField,
  IconButton,
  Divider,
  Button,
} from '@mui/material';
import React, { SyntheticEvent, useEffect, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import BaseDialog from '../../Dialogs/BaseDialog';
import TabPanel from './TabPanel';
import { parseFen } from '../../../ChessLogic/parser/fen_parser';
import { useGameState } from '../../../context/gameState';
import { parsePgnToGame } from '../../../ChessLogic/parser/pgn_parser';

export type DialogProps = {
  open: boolean;
  onClose: () => void;
};

function ImportDialog(props: DialogProps) {
  const { open, onClose } = props;
  const { gameState, setGameState } = useGameState();
  const fenRef = React.useRef<HTMLInputElement>(null);
  const pgnRef = React.useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState(0);
  const [fen, setFen] = useState('');
  const [pgnField, setPgnField] = useState('');
  const handleTabChange = (event: SyntheticEvent, newTab: number) => {
    setTab(newTab);
  };

  useEffect(() => {
    if (fen !== '') {
      setGameState({
        type: 'no promotion',
        gameState: parseFen(fen),
      });
    }
    if (pgnField !== '') {
      gameState.madeMoves = parsePgnToGame(pgnField).pgnMovesArray;
    }
  }, [fen, pgnField, gameState, setGameState]);

  const handleSave = () => {
    if (fenRef.current) {
      setFen(fenRef.current.value);
      onClose();
    }
    if (pgnRef.current) {
      setPgnField(pgnRef.current.value);
      onClose();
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
          onChange={handleTabChange}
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
          <TextField label="Import PGN" multiline rows={4} inputRef={pgnRef} />
        </Box>
      </TabPanel>
      <TabPanel value={tab} index={1}>
        <Box component="form" noValidate autoComplete="off">
          <TextField label="Import FEN" multiline rows={4} inputRef={fenRef} />
        </Box>
      </TabPanel>
      <Divider />
      <Button onClick={handleSave}>Import</Button>
    </BaseDialog>
  );
}

export default ImportDialog;
