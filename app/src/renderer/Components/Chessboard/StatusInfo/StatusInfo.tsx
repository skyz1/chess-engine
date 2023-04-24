import { Box, Stack, Typography } from '@mui/material';
import { Player } from 'renderer/ChessLogic/gameState';
import {
  additionalPieces,
  flattenCounts,
  takenPieces,
} from 'renderer/ChessLogic/statusInfo';
import { useGameState } from 'renderer/context/gameState';
import StaticPiece from '../Piece/StaticPiece';

type Props = {
  player: Player;
};

function StatusInfo({ player }: Props) {
  const { gameState } = useGameState();

  const additional = additionalPieces(gameState, player);

  return (
    <Stack
      direction="row"
      spacing={2}
      justifyContent="flex-start"
      alignItems="center"
      bgcolor={
        gameState.currentPlayer === player
          ? 'action.focus'
          : 'background.default'
      }
      padding={1}
      boxSizing="border-box"
      sx={{
        width: 'var(--boardSize)',
        height: 'var(--statusHeight)',
      }}
    >
      <Typography variant="h4" flexGrow={1} margin={0}>
        {player === 'white' ? 'White' : 'Black'}
      </Typography>
      <Stack direction="row" spacing={1} margin={0}>
        {flattenCounts(takenPieces(gameState, player)).map((piece) => (
          <Box height={32} width={32}>
            <StaticPiece
              key={piece}
              piece={{ piece, player: player === 'white' ? 'black' : 'white' }}
            />
          </Box>
        ))}
      </Stack>
      {additional > 0 && (
        <Typography variant="h5" margin={0}>
          +{additional}
        </Typography>
      )}
    </Stack>
  );
}
export default StatusInfo;
