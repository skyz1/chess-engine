import { Box, Stack } from '@mui/material';
import Board from './Board/Board';
import StatusInfo from './StatusInfo/statusInfo';
import ExpButton from './pgn_export/pgn_parser';
import ButtonFWDBWD from './ButtonFWDBWD/ButtonFwdBwd';


function Chessboard() {
  return (
    <Stack justifyContent="center" overflow="hidden">
      <StatusInfo player="black" />
      <Box
        flex="1 1 0px"
        display="flex"
        flexDirection="row"
        justifyContent="center"
      >
        <Board />
        <ExpButton />
        <ButtonFWDBWD />
      </Box>
      <StatusInfo player="white" />
    </Stack>
  );
}

export default Chessboard;
