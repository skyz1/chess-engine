import React, { SyntheticEvent, useState } from 'react';
import { Box, IconButton, Tab, Tabs, TextField } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { DialogProps } from './ImportDialog';
import TabPanel from './TabPanel';
import BaseDialog from '../../Dialogs/BaseDialog';
import CopyButton from './CopyButton';

function ExportDialog(props: DialogProps) {
  const { open, onClose } = props;
  const [value, setValue] = useState(0);

  // TODO: Implement getPGN
  const getPGN = (): string => {
    return '';
  };

  // TODO: Implement getFEN
  const getFEN = (): string => {
    return '';
  };

  const handleChange = (event: SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <BaseDialog open={open} onClose={() => {}}>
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
          value={value}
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
      <TabPanel value={value} index={0}>
        <Box>
          <TextField
            label="Export PGN"
            value={getPGN()}
            multiline
            rows={4}
            InputProps={{
              readOnly: true,
              endAdornment: <CopyButton value={getPGN()} />,
            }}
          />
        </Box>
      </TabPanel>
      <TabPanel value={value} index={1}>
        <Box>
          <TextField
            label="Export FEN"
            value={getFEN()}
            multiline
            rows={4}
            InputProps={{
              readOnly: true,
              endAdornment: <CopyButton value={getFEN()} />,
            }}
          />
        </Box>
      </TabPanel>
    </BaseDialog>
  );
}

export default ExportDialog;
