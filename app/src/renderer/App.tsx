import { Route, MemoryRouter as Router, Routes } from 'react-router-dom';
import Home from './Components/Home';

import './App.css';

import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import { GameStateProvider } from './Components/Chessboard/context/gameState';

export default function App() {
  return (
    <GameStateProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </Router>
    </GameStateProvider>
  );
}
