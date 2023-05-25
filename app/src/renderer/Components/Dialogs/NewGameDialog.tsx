import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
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
import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { initialGameState } from 'renderer/ChessLogic/chessLogic';
import { useGameState } from 'renderer/context/gameState';
import { useNewGameVisible } from 'renderer/context/newGameVIsibleState';
import {
  PlayerInfo,
  initialPlayerInfoState,
  usePlayerInfoState,
} from 'renderer/context/playerInfoState';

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
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function NewGameDialog() {
  const { newGameVisible, setNewGameVisible } = useNewGameVisible();
  const { playerInfoState, setPlayerInfoState } = usePlayerInfoState();
  const { gameState, setGameState } = useGameState();
  const [selectedTab, setValue] = useState(0);
  const [dropdownValue, setDropdownValue] = useState(
    'Player 1 White - Player 2 Black'
  );

  const [setupDone, setSetupDone] = useState(false);

  const handleDropdownChange = (event: SelectChangeEvent) => {
    setDropdownValue(event.target.value as string);
  };

  const player1NameInput = useRef<HTMLInputElement>(null);
  const player2NameInput = useRef<HTMLInputElement>(null);

  // const startEngine = (player: 1 | 2) => {
  //   (player === 1
  //     ? window.engine1.startEngine(playerInfoState.player1.enginePath)
  //     : window.engine2.startEngine(playerInfoState.player2.enginePath)
  //   )
  //     .then(() => {
  //       const newPlayerInfo = playerInfoState;
  //       if (player === 1) {
  //         newPlayerInfo.player1.hasStarted = true;
  //       } else if (player === 2) {
  //         newPlayerInfo.player2.hasStarted = true;
  //       }

  //       setPlayerInfoState(newPlayerInfo);
  //       return null;
  //     })
  //     .catch((err) => {
  //       console.log(err);
  //     });
  // };

  const setupRemainingInfo = (player1Name: string, player2Name: string) => {
    if (
      !player1Name ||
      !player2Name ||
      player1Name === '' ||
      player2Name === ''
    ) {
      console.log('Please enter a name for both players');
      return;
    }

    const prevPlayerInfo = playerInfoState;
    // put new sides for players
    if (dropdownValue === 'Player 1 White - Player 2 Black') {
      prevPlayerInfo.player1.color = 'white';
      prevPlayerInfo.player2.color = 'black';
    } else if (dropdownValue === 'Player 1 Black - Player 2 White') {
      prevPlayerInfo.player1.color = 'black';
      prevPlayerInfo.player2.color = 'white';
    } else if (dropdownValue === 'Random') {
      const random = Math.random();
      prevPlayerInfo.player1.color = random < 0.5 ? 'white' : 'black';
      prevPlayerInfo.player2.color = random < 0.5 ? 'black' : 'white';
    }

    setPlayerInfoState(prevPlayerInfo);

    setSetupDone(true);

    setNewGameVisible(false);
  };

  const handleStartGame = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    let player1Name = player1NameInput.current?.value || '';
    let player2Name = player2NameInput.current?.value || '';

    if (playerInfoState.player1.type === 'engine') {
      player1Name = 'Engine Player 1';
      window.engine1
        .startEngine(playerInfoState.player1.enginePath)
        .then(() => {
          const newPlayerInfo = playerInfoState;
          newPlayerInfo.player1.hasStarted = true;

          setPlayerInfoState(newPlayerInfo);

          if (
            (playerInfoState.player2.type === 'engine' &&
              playerInfoState.player2.hasStarted) ||
            playerInfoState.player2.type === 'human'
          ) {
            setupRemainingInfo(player1Name, player2Name);
          }
          return null;
        })
        .catch((err) => {
          console.log(err);
        });
    }

    if (playerInfoState.player2.type === 'engine') {
      player2Name = 'Engine Player 2';
      window.engine2
        .startEngine(playerInfoState.player2.enginePath)
        .then(() => {
          const newPlayerInfo = playerInfoState;
          newPlayerInfo.player2.hasStarted = true;

          setPlayerInfoState(newPlayerInfo);

          if (
            (playerInfoState.player1.type === 'engine' &&
              playerInfoState.player1.hasStarted) ||
            playerInfoState.player1.type === 'human'
          ) {
            setupRemainingInfo(player1Name, player2Name);
          }
          return null;
        })
        .catch((err) => {
          console.log(err);
        });
    }

    if (
      playerInfoState.player1.type === 'human' &&
      playerInfoState.player2.type === 'human'
    ) {
      setupRemainingInfo(player1Name, player2Name);
    }
  };

  const handleChooseEngine = (player: 1 | 2) => {
    (player === 1 ? window.engine1.openEngine() : window.engine2.openEngine())
      .then((updatedEnginePath) => {
        if (!updatedEnginePath) {
          return;
        }

        const updatedPlayerInfo: PlayerInfo = {
          ...playerInfoState,
        };

        if (player === 1) {
          updatedPlayerInfo.player1 = {
            name: 'Engine Player 1',
            color: 'white',
            type: 'engine',
            enginePath: updatedEnginePath,
            isWaitingForEngine: false,
            hasStarted: false,
          };
        } else if (player === 2) {
          updatedPlayerInfo.player2 = {
            name: 'Engine Player 2',
            color: 'black',
            type: 'engine',
            enginePath: updatedEnginePath,
            isWaitingForEngine: false,
            hasStarted: false,
          };
        }

        setPlayerInfoState(updatedPlayerInfo);
        return updatedEnginePath;
      })
      .catch((err) => {
        console.log(err);
      });
  };

  useEffect(() => {
    setPlayerInfoState(initialPlayerInfoState);
  }, [selectedTab, setPlayerInfoState]);

  useEffect(() => {
    if (setupDone) {
      setGameState({
        type: 'no promotion',
        gameState: { ...initialGameState },
      });
      setSetupDone(false);
    }
  }, [setGameState, setupDone]);

  return (
    <Dialog open={newGameVisible} onClose={() => setNewGameVisible(false)}>
      <DialogTitle>Start new game</DialogTitle>
      <DialogContent>
        {playerInfoState.player1.hasStarted &&
          playerInfoState.player2.hasStarted && (
            <Typography>Both engines have started</Typography>
          )}
        <form noValidate autoComplete="off" onSubmit={handleStartGame}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={selectedTab}
              onChange={(_, newValue) => setValue(newValue)}
            >
              <Tab label="Player vs Player" />
              <Tab label="Player vs Engine" />
              <Tab label="Engine vs Engine" />
            </Tabs>
          </Box>
          <TabPanel value={selectedTab} index={0}>
            <Box paddingBottom={2}>
              <InputLabel htmlFor="player1">Player 1</InputLabel>
              <Input placeholder="John Doe" inputRef={player1NameInput} />
            </Box>
            <Box>
              <InputLabel htmlFor="player2">Player 2</InputLabel>
              <Input placeholder="John Doe" inputRef={player2NameInput} />
            </Box>
          </TabPanel>
          <TabPanel value={selectedTab} index={1}>
            <Box paddingBottom={2}>
              <InputLabel htmlFor="player1">Player 1</InputLabel>
              <Input placeholder="John Doe" inputRef={player1NameInput} />
            </Box>
            <Box paddingBottom={2}>
              <InputLabel htmlFor="player2">Player 2</InputLabel>
              <Button variant="contained" onClick={() => handleChooseEngine(2)}>
                Choose Engine
              </Button>
              {playerInfoState.player2.type === 'engine' && (
                <Typography color="black">
                  {playerInfoState.player2.enginePath}
                </Typography>
              )}
            </Box>
          </TabPanel>
          <TabPanel value={selectedTab} index={2}>
            <Box paddingBottom={2}>
              <InputLabel htmlFor="player1">Player 1</InputLabel>
              <Button variant="contained" onClick={() => handleChooseEngine(1)}>
                Choose Engine 1
              </Button>
              {playerInfoState.player1.type === 'engine' && (
                <Typography>{playerInfoState.player1.enginePath}</Typography>
              )}
            </Box>
            <Box paddingBottom={2}>
              <InputLabel htmlFor="player2">Player 2</InputLabel>
              <Button variant="contained" onClick={() => handleChooseEngine(2)}>
                Choose Engine 2
              </Button>
              {playerInfoState.player2.type === 'engine' && (
                <Typography>{playerInfoState.player2.enginePath}</Typography>
              )}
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
          <Box marginLeft={3} marginTop={4}>
            <Button variant="contained" type="submit">
              Start Game
            </Button>
          </Box>
        </form>
      </DialogContent>
      {/* <DialogActions>
        <Button onClick={() => setOpen(false)}>Cancel</Button>
        <Button onClick={() => handleStartGame()}>Start Game</Button>
      </DialogActions> */}
    </Dialog>
  );
}
