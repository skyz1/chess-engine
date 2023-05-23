import { Button, Grid } from '@mui/material';
import { Player, PromotionPiece } from 'renderer/ChessLogic/gameState';
import StaticPiece from '../Chessboard/Piece/StaticPiece';
import BaseDialog from './BaseDialog';

export type PromotionDialogProps = {
  open: boolean;
  currentPlayer: Player;
  onPieceSelected: (piece: PromotionPiece) => void;
};

export default function PromotionDialog(props: PromotionDialogProps) {
  const { open, onPieceSelected, currentPlayer: player } = props;
  return (
    <BaseDialog
      open={open}
      onClose={() => {}}
      title="Select a piece for pawn promotion"
    >
      <Grid
        container
        spacing={2}
        direction="row"
        justifyContent="center"
        alignItems="center"
      >
        {(['knight', 'bishop', 'rook', 'queen'] as const).map((piece) => (
          <Grid item height={128} width={128} key={piece}>
            <Button
              sx={{ height: '100%', width: '100%' }}
              onClick={() => onPieceSelected(piece)}
            >
              <StaticPiece key={piece} piece={{ piece, player }} />
            </Button>
          </Grid>
        ))}
      </Grid>
    </BaseDialog>
  );
}
