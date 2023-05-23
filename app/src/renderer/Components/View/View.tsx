import AppBar from '@mui/material/AppBar';
import { Box, Toolbar, Button } from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import AddIcon from '@mui/icons-material/Add';
import FlagIcon from '@mui/icons-material/Flag';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import { useState } from 'react';
import NotationView from './NotationView/NotationView';
import ImportDialog from './Modal/ImportDialog';
import ExportDialog from './Modal/ExportDialog';

function View() {
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);

  // TODO: Handle Upload
  const onImport = () => {
    setImportDialogOpen(true);
  };

  // TODO: Handle Download
  const onExport = () => {
    setExportDialogOpen(true);
  };

  // TODO: Handle Add
  const onAdd = () => {};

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
            <Button
              variant="contained"
              size="large"
              sx={{ 'margin-right': '12px' }}
              onClick={onExport}
            >
              <UploadIcon />
            </Button>
            <Button
              variant="contained"
              size="large"
              sx={{ 'margin-left': '12px' }}
              onClick={onImport}
            >
              <DownloadIcon />
            </Button>
          </Toolbar>
        </AppBar>
        <Box sx={{ height: '33%', borderBottom: 1, borderColor: 'divider' }} />
        <Box sx={{ height: '100%', minHeight: '100px' }}>
          <NotationView />
        </Box>
        <AppBar position="sticky" sx={{ top: 'auto', bottom: 0 }}>
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            <Button variant="contained" size="large" onClick={onAdd}>
              <AddIcon />
            </Button>
            <Box>
              <Toolbar>
                <Button
                  variant="contained"
                  size="large"
                  sx={{ 'margin-right': '12px' }}
                  onClick={onBackward}
                >
                  <ArrowBackIosNewIcon />
                </Button>
                <Button
                  variant="contained"
                  size="large"
                  sx={{ 'margin-left': '12px' }}
                  onClick={onForward}
                >
                  <ArrowForwardIosIcon />
                </Button>
              </Toolbar>
            </Box>
            <Button variant="contained" size="large" onClick={onResign}>
              <FlagIcon />
            </Button>
          </Toolbar>
        </AppBar>
      </Box>
    </>
  );
}

export default View;
