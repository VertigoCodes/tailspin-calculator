/**
 * TailSpin Turn Actions Component
 * Optional turn helpers for passive score calculator mode.
 * The app does not enforce turn structure - players use these helpers as needed.
 */

import { motion } from 'framer-motion';
import { Dice1, Zap } from 'lucide-react';
import { Button } from '../shared/Button';
import { useTurnActions } from '../../hooks/useGameState';
import { useCurrentPlayer } from '../../hooks/useGameState';
import type { GameChangerCard } from '../../types/cards';

export function TurnActions() {
  const {
    playGameChanger,
    playNoWay,
    resolveGameChanger,
    rollDie,
    rolledDieValue,
    pendingGameChanger,
    pendingNoWay,
  } = useTurnActions();

  const currentPlayer = useCurrentPlayer();

  // Type guard for pendingGameChanger
  const hasPendingGameChanger = pendingGameChanger !== null;

  return (
    <div className="panel p-4">
      {/* Game Changer Quick Play (Optional) */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-wood-300 mb-2 flex items-center gap-2">
          <Zap className="w-4 h-4 text-gold-400" />
          Game Changers (Optional)
        </h4>
        <div className="flex flex-wrap gap-2">
          {['switch', 'ditch', 'noway'].map(type => (
            <button
              key={type}
              onClick={() => {
                if (type === 'noway') {
                  playNoWay();
                } else {
                  const card: GameChangerCard = {
                    id: `gc_${type}`,
                    name: type === 'switch' ? 'SWITCH IT!' : type === 'ditch' ? 'DITCH IT!' : 'NO WAY!',
                    type: 'gamechanger',
                    changerType: type as 'switch' | 'ditch' | 'noway',
                    frequency: 1,
                    points: 0,
                    letterCount: 0,
                  };
                  playGameChanger(card);
                }
              }}
              disabled={hasPendingGameChanger || pendingNoWay}
              className={`
                px-3 py-2 rounded-lg text-sm font-medium transition-all
                ${type === 'noway' 
                  ? 'bg-red-500/20 border border-red-500/30 text-red-300 hover:bg-red-500/30'
                  : 'bg-felt-700/50 border border-felt-600 text-felt-100 hover:bg-felt-600'}
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            >
              {type === 'switch' ? '🔄 Switch It!' : type === 'ditch' ? '🗑️ Ditch It!' : '🛑 No Way!'}
            </button>
          ))}
        </div>
        {(hasPendingGameChanger || pendingNoWay) && (
          <motion.p className="mt-2 text-sm text-gold-300 flex items-center gap-1">
            <span className="animate-pulse">⚡</span>
            {hasPendingGameChanger ? 'Waiting for resolution...' : 'Cancelled!'}
          </motion.p>
        )}
      </div>

      {/* Die Roll (Optional) */}
      <div className="mb-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => rollDie()}
          disabled={hasPendingGameChanger || pendingNoWay}
          leftIcon={<Dice1 className="w-4 h-4" />}
        >
          Roll Die (Optional)
        </Button>
        {rolledDieValue && (
          <motion.div
            className="mt-2 p-3 bg-wood-800/50 rounded-xl border border-gold-500/30 text-center"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 15, stiffness: 200 }}
          >
            <p className="text-sm text-wood-300 mb-1">You rolled:</p>
            <span className="font-serif text-5xl font-bold text-gold-400">{rolledDieValue}</span>
          </motion.div>
        )}
      </div>

      {/* Resolve Game Changer */}
      {hasPendingGameChanger && rolledDieValue && !pendingNoWay && (
        <motion.div className="mb-4 p-4 bg-felt-700/50 rounded-xl border border-felt-500">
          <p className="font-medium text-felt-100 mb-2">
            {pendingGameChanger!.changerType === 'switch'
              ? `Swap ${rolledDieValue} cards with another player`
              : `Give away ${rolledDieValue} cards`}
          </p>
          <Button variant="primary" onClick={resolveGameChanger} fullWidth>
            Resolve Game Changer
          </Button>
        </motion.div>
      )}

      {/* Current Player Indicator */}
      <motion.div className="mt-4 p-3 bg-wood-800/50 rounded-xl border border-wood-600/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: currentPlayer?.color }}
            />
            <span className="font-medium text-card-white">
              {currentPlayer?.name}'s Turn
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}