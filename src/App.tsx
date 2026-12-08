/**
 * TailSpin ScoreKeeper - Main App Component
 * React Router setup for page navigation
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './components/pages/Home';
import { GameSetup } from './components/game/GameSetup';
import { GameScreen } from './components/game/GameScreen';
import { Rules } from './components/pages/Rules';
import { GameOver } from './components/game/GameOver';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/setup" element={<GameSetup />} />
        <Route path="/game" element={<GameScreen />} />
        <Route path="/rules" element={<Rules />} />
        <Route path="/gameover" element={<GameOver />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;