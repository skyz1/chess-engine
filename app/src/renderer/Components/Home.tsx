import Chessboard from './Chessboard';
import ButtonFWDBWD from './Chessboard/ButtonFWDBWD/ButtonFwdBwd';
import ExpButton from './Chessboard/pgn_export/pgn_parser';
import styles from './Home.module.scss';
import NotationView from './NotationView/NotationView';

function Home() {
  return (
    <div className={styles.home_wrapper}>
      <Chessboard />

      {/* <ExpButton /> */}
      {/* <ButtonFWDBWD /> */}
      <NotationView />
    </div>
  );
}

export default Home;
