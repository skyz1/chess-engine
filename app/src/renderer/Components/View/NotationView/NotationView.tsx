import { List, ListItem, ListItemText } from '@mui/material';
import React from 'react';
import styles from './NotationView.module.scss';
import { useGameState } from '../../../context/gameState';

function NotationView() {
  const { gameState } = useGameState();
  const generateList = () => {
    const list = [];
    for (let i = 0; i < gameState.madeMoves.length; i += 2) {
      list.push(
        <ListItem>
          <ListItemText
            primary={`${i / 2 + 1}. ${gameState.madeMoves[i]} ${
              gameState.madeMoves[i + 1] ? gameState.madeMoves[i + 1] : ''
            }`}
          />
        </ListItem>
      );
    }
    return list;
  };

  return (
    <div className={styles.notationView__container}>
      <List style={{ maxHeight: '100%', overflow: 'auto' }}>
        {generateList()}
      </List>
    </div>
  );
}

export default NotationView;
