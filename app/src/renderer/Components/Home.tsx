import { useState } from 'react';
import Board from './Chessboard/Board/Board';
import { GameState } from './Chessboard/ChessLogic/gameState';
import { initialGameState } from './Chessboard/ChessLogic/chessLogic';
import styles from './Home.module.scss';
import { useGameState } from './Chessboard/context/gameState';

function Home() {
  const { gameState, setGameState } = useGameState();

  return (
    <div className={styles.home_wrapper}>
      <Board />
    </div>
  );
}

export default Home;
