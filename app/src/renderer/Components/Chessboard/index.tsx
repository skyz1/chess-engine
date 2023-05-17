import { Box, Stack } from '@mui/material';
import Board from './Board/Board';
import StatusInfo from './StatusInfo/statusInfo';


function Chessboard() {
  return (
    <Stack justifyContent="center" overflow="hidden">
      <StatusInfo player="black" />
      <Box
        flex="1 1 0px"
        display="flex"
        flexDirection="column"
        justifyContent="center"
      >
        <Board />
      </Box>
      <StatusInfo player="white" />
    </Stack>
  );
}

export default Chessboard;
