/**
 * TailSpin Game Setup Screen
 * Player count slider and name entry
 */

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { User, Play, ArrowRight, Info } from 'lucide-react';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { useGameLifecycle } from '../../hooks/useGameState';
import { Link } from 'react-router-dom';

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

  const handlePlayerCountChange = useCallback((value: number) => {
    setPlayerCount(value);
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
      className="min-h-screen bg-[#1E1E1E] text-[#FEFEFE] flex flex-col"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      {/* Back to Home */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[#FEFEFE]/70 hover:text-[#FE5B3F] transition-colors text-sm font-medium mb-8"
        >
          <ArrowRight className="w-4 h-4" /> Back to Home
        </Link>
      </div>

      <main className="flex-1 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-20 h-20 mx-auto mb-6 rounded-xl bg-gradient-to-br from-[#2E406E] to-[#FE5B3F] flex items-center justify-center shadow-[0_8px_32px_rgba(255,192,26,0.4)]">
              <svg className="w-12 h-12 text-[#1E1E1E]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M4 4h16v16H4z" />
                <path d="M8 8h8v8H8z" />
              </svg>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#FEFEFE] tracking-tight mb-2">TailSpin</h1>
            <p className="text-[#FEFEFE]/60 text-lg">New Game Setup</p>
          </div>

          {/* Player Count Slider */}
          <div className="panel p-6 mb-8">
            <div className="bg-[#2E406E]/10 border border-[#2E406E]/30 rounded-xl p-6">
              <h2 className="font-serif text-xl font-bold text-[#FEFEFE] mb-6 flex items-center gap-2">
                <User className="w-6 h-6 text-[#FE5B3F]" />
                Number of Players
              </h2>

              <div className="flex items-center gap-6">
                {/* Slider */}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[#FEFEFE]/50">2 Players</span>
                    <span className="text-xs text-[#FEFEFE]/50">6 Players</span>
                  </div>
                  <input
                    type="range"
                    min={MIN_PLAYERS}
                    max={MAX_PLAYERS}
                    step={1}
                    value={playerCount}
                    onChange={e => handlePlayerCountChange(parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-[#2E406E]/20 rounded-lg appearance-none cursor-pointer accent-[#FE5B3F]"
                  />
                </div>

                {/* Current Value */}
                <div className="text-center min-w-[60px]">
                  <span className="font-serif text-5xl font-bold text-[#FEFEFE] tabular-nums">{playerCount}</span>
                  <p className="text-sm text-[#FEFEFE]/60 mt-1">Players</p>
                </div>
              </div>
            </div>
          </div>

          {/* Player Names */}
          <div className="panel p-6 mb-8">
            <div className="bg-[#2E406E]/10 border border-[#2E406E]/30 rounded-xl p-6">
              <h2 className="font-serif text-xl font-bold text-[#FEFEFE] mb-6 flex items-center gap-2">
                <User className="w-6 h-6 text-[#FE5B3F]" />
                Player Names
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: playerCount }).map((_, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div className="relative group">
                      <Input
                        label={`Player ${index + 1}`}
                        value={playerNames[index]}
                        onChange={e => handleNameChange(index, e.target.value)}
                        placeholder={DEFAULT_NAMES[index]}
                        autoComplete="off"
                        className="group-focus-within:border-[#FE5B3F] group-focus-within:ring-1 group-focus-within:ring-[#FE5B3F]"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Start Button */}
          <Button
            variant="accent"
            size="xl"
            fullWidth
            onClick={handleStart}
            leftIcon={<Play className="w-6 h-6" />}
            rightIcon={<ArrowRight className="w-6 h-6" />}
            className="py-4 text-lg"
          >
            Start Game
          </Button>

          {/* Quick Rules Link */}
          <div className="mt-8 text-center">
            <Link
              to="/rules"
              className="text-[#FEFEFE]/70 hover:text-[#FE5B3F] transition-colors text-sm font-medium flex items-center justify-center gap-2"
            >
              <Info className="w-4 h-4" />
              Quick Rules Reference
            </Link>
          </div>
        </div>
      </main>
    </motion.div>
  );
}