import AppBar from '@mui/material/AppBar';
import { Box, Toolbar, Button } from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import AddIcon from '@mui/icons-material/Add';
import FlagIcon from '@mui/icons-material/Flag';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import NotationView from './NotationView/NotationView';

// TODO: Handle Upload
const onUpload = () => {};

// TODO: Handle Download
const onDownload = () => {};

// TODO: Handle Add
const onAdd = () => {};

// TODO: Handle Backward
const onBackward = () => {};

// TODO: Handle Forward
const onForward = () => {};

// TODO: Handle Resign
const onResign = () => {};

function View() {
  return (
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
            onClick={onUpload}
          >
            <UploadIcon />
          </Button>
          <Button
            variant="contained"
            size="large"
            sx={{ 'margin-left': '12px' }}
            onClick={onDownload}
          >
            <DownloadIcon />
          </Button>
        </Toolbar>
      </AppBar>
      <Box sx={{ height: 300, borderBottom: 1 }} />
      <Box sx={{ height: '100%' }}>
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
  );
}

export default View;
