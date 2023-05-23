import { IconButton } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import React from 'react';

type CopyButtonProps = {
  value: string;
};

// TODO: Implement CopyButton

function CopyButton(props: CopyButtonProps) {
  // TODO: Handle Copy
  const onCopy = (event: React.MouseEvent<HTMLButtonElement>, text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <IconButton onClick={onCopy(props.value)}>
      <ContentCopyIcon />
    </IconButton>
  );
}

export default CopyButton;
