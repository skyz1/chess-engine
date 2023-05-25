import AppBar from '@mui/material/AppBar';
import { Box, Toolbar, Button, Tooltip, Typography } from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import AddIcon from '@mui/icons-material/Add';
import FlagIcon from '@mui/icons-material/Flag';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import { useState } from 'react';
import { useNewGameVisible } from 'renderer/context/newGameVIsibleState';
import NotationView from './NotationView/NotationView';
import ImportDialog from './Modal/ImportDialog';
import ExportDialog from './Modal/ExportDialog';
import { useGameState } from 'renderer/context/gameState';

function View() {
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const { setNewGameVisible } = useNewGameVisible();
  const { gameState } = useGameState();

  // TODO: Handle Upload
  const onImport = () => {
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
  const onBackward = () => {};

  // TODO: Handle Forward
  const onForward = () => {};

  // TODO: Handle Resign
  const onResign = () => {};

  const handleClose = () => {
    setImportDialogOpen(false);
    setExportDialogOpen(false);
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
