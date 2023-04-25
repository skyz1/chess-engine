import Chessboard from './Chessboard';
import styles from './Home.module.scss';

function Home() {
  return (
    <div className={styles.home_wrapper}>
      <Chessboard />
    </div>
  );
}

export default Home;
