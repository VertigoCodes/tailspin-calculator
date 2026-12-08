/**
 * TailSpin Game Setup Screen
 * Player count and name entry
 */

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, User, Play } from 'lucide-react';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { useGameLifecycle } from '../../hooks/useGameState';

const MAX_PLAYERS = 6;
const MIN_PLAYERS = 2;

const DEFAULT_NAMES = [
  'Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6',
];

export function GameSetup() {
  const { startGame } = useGameLifecycle();
  const [playerCount, setPlayerCount] = useState(2);
  const [playerNames, setPlayerNames] = useState<string[]>(
    Array(MAX_PLAYERS).fill('').map((_, i) => DEFAULT_NAMES[i])
  );

  const handlePlayerCountChange = useCallback((delta: number) => {
    setPlayerCount(prev => Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, prev + delta)));
  }, []);

  const handleNameChange = useCallback((index: number, name: string) => {
    setPlayerNames(prev => {
      const next = [...prev];
      next[index] = name.trim() || DEFAULT_NAMES[index];
      return next;
    });
  }, []);

  const handleStart = useCallback(() => {
    const names = playerNames.slice(0, playerCount).map((n, i) => n.trim() || DEFAULT_NAMES[i]);
    startGame(names);
  }, [playerCount, playerNames, startGame]);

  return (
    <motion.div
      className="max-w-2xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      {/* Header */}
      <div className="text-center mb-10">
        <div className="w-20 h-20 mx-auto mb-6 rounded-xl bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center shadow-[0_8px_32px_rgba(255,192,26,0.4)]">
          <svg className="w-12 h-12 text-wood-950" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M4 4h16v16H4z" />
            <path d="M8 8h8v8H8z" />
          </svg>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-gold-400 tracking-tight mb-2">TailSpin</h1>
        <p className="text-wood-300 text-lg">New Game Setup</p>
      </div>

      {/* Player Count Selector */}
      <div className="panel p-6 mb-6">
        <h2 className="font-serif text-xl font-bold text-gold-400 mb-4 flex items-center gap-2">
          <User className="w-6 h-6" />
          Number of Players
        </h2>
        <div className="flex items-center justify-center gap-6">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => handlePlayerCountChange(-1)}
            disabled={playerCount <= MIN_PLAYERS}
            aria-label="Decrease players"
          >
            <Minus className="w-6 h-6" />
          </Button>
          
          <div className="text-center">
            <span className="font-serif text-5xl font-bold text-gold-400 tabular-nums">{playerCount}</span>
            <p className="text-sm text-wood-300 mt-1">Players</p>
          </div>
          
          <Button
            variant="secondary"
            size="lg"
            onClick={() => handlePlayerCountChange(1)}
            disabled={playerCount >= MAX_PLAYERS}
            aria-label="Increase players"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      </div>

      {/* Player Names */}
      <div className="panel p-6 mb-6">
        <h2 className="font-serif text-xl font-bold text-gold-400 mb-4 flex items-center gap-2">
          <User className="w-6 h-6" />
          Player Names
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: playerCount }).map((_, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Input
                label={`Player ${index + 1}`}
                value={playerNames[index]}
                onChange={e => handleNameChange(index, e.target.value)}
                placeholder={DEFAULT_NAMES[index]}
                autoComplete="off"
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Start Button */}
      <Button
        variant="accent"
        size="xl"
        fullWidth
        onClick={handleStart}
        leftIcon={<Play className="w-6 h-6" />}
        className="py-4"
      >
        Start Game
      </Button>

      {/* Quick Rules Link */}
      <div className="mt-6 text-center">
        <button className="text-wood-400 hover:text-gold-400 text-sm font-medium transition-colors">
          Quick Rules Reference
        </button>
      </div>
    </motion.div>
  );
}