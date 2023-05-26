import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { PropsWithChildren } from 'react';
import { useNewGameVisible } from 'renderer/context/newGameVIsibleState';

export type BaseDialogProps = {
  open: boolean;
  onClose: () => void;
  onNewGame?: () => void;
  title?: string;
};

export default function BaseDialog(props: PropsWithChildren<BaseDialogProps>) {
  const { open, onClose, onNewGame, title, children } = props;
  const { setNewGameVisible } = useNewGameVisible();

  return (
    <Dialog open={open} onClose={onClose}>
      {title && <DialogTitle>{title}</DialogTitle>}
      <DialogContent>{children}</DialogContent>
      {onNewGame && (
        <DialogActions>
          <Button
            onClick={() => {
              onClose();
              onNewGame();
              setNewGameVisible(true);
            }}
            autoFocus
          >
            New Game
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
}
