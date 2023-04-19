import Board from './Chessboard/Board/Board';
import styles from './Home.module.scss';

function Home() {
  return (
    <div className={styles.home_wrapper}>
      <Board />
    </div>
  );
}

export default Home;
