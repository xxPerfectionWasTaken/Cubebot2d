import { useState } from 'react';
import Game from './components/Game';
import StartScreen from './components/StartScreen';
import GameOver from './components/GameOver';

export default function App() {
  const [gameState, setGameState] = useState('start'); // start, playing, gameover
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try { return parseInt(localStorage.getItem('hs') || '0'); } catch { return 0; }
  });

  const handleStart = () => {
    setScore(0);
    setGameState('playing');
  };

  const handleGameOver = (finalScore) => {
    setScore(finalScore);
    if (finalScore > highScore) {
      setHighScore(finalScore);
      try { localStorage.setItem('hs', finalScore); } catch {}
    }
    setGameState('gameover');
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center overflow-hidden">
      {gameState === 'start' && <StartScreen onStart={handleStart} highScore={highScore} />}
      {gameState === 'playing' && <Game onGameOver={handleGameOver} />}
      {gameState === 'gameover' && <GameOver score={score} highScore={highScore} onRestart={handleStart} onMenu={() => setGameState('start')} />}
    </div>
  );
}
