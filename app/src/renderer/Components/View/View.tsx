import AppBar from '@mui/material/AppBar';
import { Box, Toolbar, Button, Tooltip, Typography } from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import AddIcon from '@mui/icons-material/Add';
import FlagIcon from '@mui/icons-material/Flag';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import { useState } from 'react';
import { useNewGameVisible } from '../../context/newGameVIsibleState';
import { useGameState } from '../../context/gameState';
import NotationView from './NotationView/NotationView';
import ImportDialog from './Modal/ImportDialog';
import ExportDialog from './Modal/ExportDialog';
import {
  parsePgnToBoard,
  parsePgnToGame,
} from '../../ChessLogic/parser/pgn_parser';

/* eslint-disable */

const pgnNote =
  '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 c6 5. Nf3 Bf5 6. Bd3 Bxd3 7. Qxd3 e6 8. O-O Nf6 9. Bg5 Nbd7 10. Ne5 Qc7 11. Ne2 Nxe5 12. dxe5 Qxe5 13. Bxf6 gxf6 14. Rfe1 Bd6 15. Ng3 Qd5 16. Rad1 Qxd3 17. Rxd3 O-O-O 18. Red1 Be7 19. Ne4 Rxd3 20. Rxd3 Rd8 21. Rh3 f5 0-1 /';

const pgnNote2 =
  '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O Bxc3 9. d5 Nce5 10. bxc3 Nxc4 11. Qd4 Ncd6 12. Qxg7 Qf6 13. Qxf6 Nxf6 14. Re1+ Kf8 15. Bh6+ Kg8 16. Re5 Ng4 17. Rg5+ Ng7 18. Rxg7+ Kf8 19. Rxg4+ Ke8 20. Ng5 Bd7 21. Re1+ Kd8 22. Nxf7+ 1-0';

const pgnNote3 =
  '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. b4 c5 2. bxc5 d5 3. c6 Bf5 4. c7 d4 5. c8=Q d3 6. Qc3 e2 7.';

function View() {
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const { setNewGameVisible } = useNewGameVisible();
  const [pointer, setPointer] = useState(0);
  const { gameState, setGameState } = useGameState();
  const [ PgnArray, setPgnArray ] = useState(['']);
  let actualMove = PgnArray[pointer];

  // TODO: Handle Upload
  const onImport = () => {
    console.log('pgnArray after open: ', PgnArray);
    setImportDialogOpen(true);
  };

  // TODO: Handle Download
  const onExport = () => {
    setExportDialogOpen(true);
  };

  // TODO: Handle Add
  const onStartNewGame = () => {
    setNewGameVisible(true);
  };

  // TODO: Handle Backward
  const onBackward = () => {
    pointer === 0 ? setPointer(pointer) : setPointer(pointer - 1);
  };

  // TODO: Handle Forward
  const onForward = () => {
    pointer === PgnArray.length - 1
      ? setPointer(pointer)
      : setPointer(pointer + 1);
    const updateBoard = parsePgnToBoard(actualMove, gameState);

    if (actualMove.includes('=')) {
      if (updateBoard === undefined) {
        return;
      }
      const promoPiece = updateBoard.newPiece;
      setGameState({
        type: 'no promotion',
        gameState: updateBoard.nextState[promoPiece],
      });
    } else {
      if (updateBoard === undefined) {
        return;
      }
      setGameState(updateBoard.nextState);
    }
  };

  // TODO: Handle Resign
  const onResign = () => {};

  const handleClose = (result: string) => {
    console.log('result: ', result);
    if (result === '') {
      setImportDialogOpen(false);
      setExportDialogOpen(false);
    }
    else {
    setPgnArray(parsePgnToGame(result).pgnMovesArray);
    setImportDialogOpen(false);
    setExportDialogOpen(false);
    }
  };

  return (
    <>
      <ImportDialog open={importDialogOpen} onClose={handleClose} />
      <ExportDialog open={exportDialogOpen} onClose={handleClose} />

      <Box
        sx={{
          height: '100%',
          width: 'calc(100vw - var(--boardSize))',
          borderLeft: 1,
        }}
      >
        <AppBar position="static" sx={{ top: 0, bottom: 'auto' }}>
          <Toolbar>
            <Tooltip title="export">
              <Button
                variant="contained"
                size="large"
                sx={{ 'margin-right': '12px' }}
                onClick={onExport}
              >
                <UploadIcon />
              </Button>
            </Tooltip>
            <Tooltip title="import">
              <Button
                variant="contained"
                size="large"
                sx={{ 'margin-left': '12px' }}
                onClick={onImport}
              >
                <DownloadIcon />
              </Button>
            </Tooltip>
            <Box sx={{ flexGrow: 1 }} />
            <Typography
              variant="h6"
              component="div"
              sx={{ flexGrow: 1, textAlign: 'center' }}
            >
              {gameState.currentPlayer === 'white' ? 'White' : 'Black'} to move
            </Typography>
          </Toolbar>
        </AppBar>
        <Box sx={{ height: '33%', borderBottom: 1, borderColor: 'divider' }} />
        <Box sx={{ height: '100%', minHeight: '100px' }}>
          <NotationView />
        </Box>
        <AppBar position="sticky" sx={{ top: 'auto', bottom: 0 }}>
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            <Tooltip title="new game">
              <Button variant="contained" size="large" onClick={onStartNewGame}>
                <AddIcon />
              </Button>
            </Tooltip>
            <Box>
              <Toolbar>
                <Tooltip title="backward">
                  <Button
                    variant="contained"
                    size="large"
                    sx={{ 'margin-right': '12px' }}
                    onClick={onBackward}
                  >
                    <ArrowBackIosNewIcon />
                  </Button>
                </Tooltip>
                <Tooltip title="forward">
                  <Button
                    variant="contained"
                    size="large"
                    sx={{ 'margin-left': '12px' }}
                    onClick={onForward}
                  >
                    <ArrowForwardIosIcon />
                  </Button>
                </Tooltip>
              </Toolbar>
            </Box>
            <Tooltip title="resign">
              <Button variant="contained" size="large" onClick={onResign}>
                <FlagIcon />
              </Button>
            </Tooltip>
          </Toolbar>
        </AppBar>
      </Box>
    </>
  );
}

export default View;
