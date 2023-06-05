import { Tab, Tabs, Box, TextField, IconButton, Button } from '@mui/material';
import React, { SyntheticEvent, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import BaseDialog from '../../Dialogs/BaseDialog';
import TabPanel from './TabPanel';

/* eslint-disable */

export type DialogProps = {
  open: boolean;
  onClose: (result: string) => void;
};


function ImportDialog(props: DialogProps) {
  const { open, onClose } = props;
  const [value, setValue] = useState(0);
  const handleChange = (event: SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const [pgnField, setPgnField] = useState('');

  const handleClose = () => {
    onClose(pgnField);
  };

  return (
    <BaseDialog open={open} onClose={() => {handleClose}}>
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
        <IconButton onClick={() => onClose('')}>
          <CloseIcon />
        </IconButton>
      </Box>
      <TabPanel value={value} index={0}>
        <Box>
          <TextField
            label="Import PGN"
            multiline
            rows={4}
            onChange={(e) => {
              setPgnField(e.target.value);
            }}
          />
        </Box>
      </TabPanel>
      <TabPanel value={value} index={1}>
        <Box>
          <TextField label="Import FEN" multiline rows={4} />
        </Box>
      </TabPanel>
      <Button onClick={() => onClose(pgnField)}>Import</Button>
    </BaseDialog>
  );
}

export default ImportDialog;
