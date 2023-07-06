import { Divider, List, ListItem, ListItemText } from '@mui/material';
import React from 'react';
import { useGameState } from '../../../context/gameState';

function NotationView() {
  const { gameState } = useGameState();
  const generateList = () => {
    const list = [];
    for (let i = 0; i < gameState.madeMoves.length; i += 2) {
      list.push(
        <>
          <ListItem>
            <ListItemText
              primary={`${i / 2 + 1}. ${gameState.madeMoves[i]} ${
                gameState.madeMoves[i + 1] ? gameState.madeMoves[i + 1] : ''
              }`}
            />
          </ListItem>
          <Divider variant="middle" />
        </>
      );
    }
    return list;
  };

  return (
    <List
      sx={{
        paddingBottom: '200px',
      }}
      // style={{ maxHeight: '100%', overflow: 'auto', paddingBottom: '200px' }}
    >
      {generateList()}
    </List>
  );
}

export default NotationView;
