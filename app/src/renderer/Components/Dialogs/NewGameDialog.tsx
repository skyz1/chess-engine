import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Tab,
  Tabs,
  Box,
  Typography,
  Input,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';
import { ReactNode, useState } from 'react';
import BaseDialog from './BaseDialog';

export type NewGameDialogProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

interface TabPanelProps {
  children?: ReactNode;
  index: number;
  value: number;
}
function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

export default function NewGameDialog(props: NewGameDialogProps) {
  const { open, setOpen } = props;
  const [value, setValue] = useState(0);
  const [dropdownValue, setDropdownValue] = useState(
    'Player 1 White - Player 2 Black'
  );

  const handleDropdownChange = (event: SelectChangeEvent) => {
    setDropdownValue(event.target.value as string);
  };

  return (
    <Dialog open={open} onClose={() => setOpen(false)}>
      <DialogTitle>Start new game</DialogTitle>
      <DialogContent>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={value}
            onChange={(_, newValue) => setValue(newValue)}
            aria-label="basic tabs example"
          >
            <Tab label="Player vs Player" />
            <Tab label="Player vs Engine" />
            <Tab label="Engine vs Engine" />
          </Tabs>
        </Box>
        <TabPanel value={value} index={0}>
          <Box paddingBottom={2}>
            <InputLabel htmlFor="player1">Player 1</InputLabel>
            <Input placeholder="John Doe" />
          </Box>
          <Box>
            <InputLabel htmlFor="player2">Player 2</InputLabel>
            <Input placeholder="John Doe" />
          </Box>
        </TabPanel>
        <TabPanel value={value} index={1}>
          <Box paddingBottom={2}>
            <InputLabel htmlFor="player1">Player 1</InputLabel>
            <Input placeholder="John Doe" />
          </Box>
          <Box paddingBottom={2}>
            <InputLabel htmlFor="player2">Player 2</InputLabel>
            <Button variant="contained">Choose Engine</Button>
          </Box>
        </TabPanel>
        <TabPanel value={value} index={2}>
          <Box paddingBottom={2}>
            <InputLabel htmlFor="player1">Player 1</InputLabel>
            <Button variant="contained">Choose Engine 1</Button>
          </Box>
          <Box paddingBottom={2}>
            <InputLabel htmlFor="player2">Player 2</InputLabel>
            <Button variant="contained">Choose Engine 2</Button>
          </Box>
        </TabPanel>

        <Box marginLeft={3}>
          <InputLabel htmlFor="player2">Pick sides</InputLabel>
          <Select value={dropdownValue} onChange={handleDropdownChange}>
            <MenuItem value="Player 1 White - Player 2 Black">
              Player 1 White - Player 2 Black
            </MenuItem>
            <MenuItem value="Player 1 Black - Player 2 White">
              Player 1 Black - Player 2 White
            </MenuItem>
            <MenuItem value="Random">Random</MenuItem>
          </Select>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpen(false)}>Cancel</Button>
        <Button onClick={() => setOpen(false)}>Start Game</Button>
      </DialogActions>
    </Dialog>
  );
}
