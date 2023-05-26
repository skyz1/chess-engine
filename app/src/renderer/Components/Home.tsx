import Chessboard from './Chessboard';
import styles from './Home.module.scss';
import NotationView from './NotationView/NotationView';

function Home() {
  return (
    <div className={styles.home_wrapper}>
      <Chessboard />
      <NotationView />
    </div>
  );
}

export default Home;
