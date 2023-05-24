import Chessboard from './Chessboard';
import styles from './Home.module.scss';
import View from './View/View';

function Home() {
  return (
    <div className={styles.home_wrapper}>
      <Chessboard />
      <View />
    </div>
  );
}

export default Home;
