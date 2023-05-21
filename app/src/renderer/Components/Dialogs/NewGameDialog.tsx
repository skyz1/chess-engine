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
import { ReactNode, useRef, useState } from 'react';
import { initialGameState } from 'renderer/ChessLogic/chessLogic';
import { useGameState } from 'renderer/context/gameState';
import { usePlayerInfoState } from 'renderer/context/playerInfoState';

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
  const { children, value, index } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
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
  const { playerInfoState, setPlayerInfoState } = usePlayerInfoState();
  const { gameState, setGameState } = useGameState();
  const [value, setValue] = useState(0);
  const [dropdownValue, setDropdownValue] = useState(
    'Player 1 White - Player 2 Black'
  );

  const handleDropdownChange = (event: SelectChangeEvent) => {
    setDropdownValue(event.target.value as string);
  };

  const player1NameInput = useRef<HTMLInputElement>(null);
  const player2NameInput = useRef<HTMLInputElement>(null);

  const handleStartGame = () => {
    const player1Name = player1NameInput.current?.value;
    const player2Name = player2NameInput.current?.value;

    if (player1Name && player2Name) {
      setPlayerInfoState({
        player1: {
          type: 'human',
          name: player1Name,
          color: dropdownValue.includes('White') ? 'white' : 'black',
        },
        player2: {
          type: 'human',
          name: player2Name,
          color: dropdownValue.includes('White') ? 'black' : 'white',
        },
      });

      setGameState({
        type: 'no promotion',
        gameState: initialGameState,
      });

      setOpen(false);
      return;
    }

    console.log('ERROR');
  };

  return (
    <Dialog open={open} onClose={() => setOpen(false)}>
      <DialogTitle>Start new game</DialogTitle>
      <DialogContent>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={value} onChange={(_, newValue) => setValue(newValue)}>
            <Tab label="Player vs Player" />
            <Tab label="Player vs Engine" />
            <Tab label="Engine vs Engine" />
          </Tabs>
        </Box>
        <TabPanel value={value} index={0}>
          <Box paddingBottom={2}>
            <InputLabel htmlFor="player1">Player 1</InputLabel>
            <Input placeholder="John Doe" inputRef={player1NameInput} />
          </Box>
          <Box>
            <InputLabel htmlFor="player2">Player 2</InputLabel>
            <Input placeholder="John Doe" inputRef={player2NameInput} />
          </Box>
        </TabPanel>
        <TabPanel value={value} index={1}>
          <Box paddingBottom={2}>
            <InputLabel htmlFor="player1">Player 1</InputLabel>
            <Input placeholder="John Doe" inputRef={player1NameInput} />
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
        <Button onClick={() => handleStartGame()}>Start Game</Button>
      </DialogActions>
    </Dialog>
  );
}
