/**
 * TailSpin Player Scores Component
 * Display all players with their scores
 */

import { motion } from 'framer-motion';
import { Crown, Trophy } from 'lucide-react';
import { usePlayersWithScores } from '../../hooks/useGameState';
import { useScoreTracking } from '../../hooks/useGameState';

export function PlayerScores() {
  const players = usePlayersWithScores();
  const { winner } = useScoreTracking();

  return (
    <div className="panel p-4 space-y-3">
      <h3 className="font-serif text-lg font-bold text-gold-400 flex items-center gap-2">
        <Trophy className="w-5 h-5" />
        Scores
      </h3>
      <div className="space-y-2" role="list" aria-label="Player scores">
        {players.map((player, index) => (
          <motion.div
            key={player.id}
            className={`
              flex items-center gap-3 p-3 rounded-xl
              ${player.isCurrent ? 'bg-gold-500/10 border border-gold-500/30 ring-1 ring-gold-500/20' : 'bg-wood-800/50 border border-wood-700/50'}
            `}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            role="listitem"
          >
            {/* Rank/Position */}
            <div className="flex-shrink-0 w-8 text-center">
              {player.isCurrent && winner?.id === player.id ? (
                <Crown className="w-5 h-5 text-gold-400 mx-auto" aria-label="Current leader" />
              ) : player.isCurrent ? (
                <span className="text-gold-400 font-bold">▶</span>
              ) : (
                <span className="text-wood-400 text-sm font-mono tabular-nums">{index + 1}.</span>
              )}
            </div>
            
            {/* Player Color Indicator */}
            <div 
              className="w-3 h-3 rounded-full flex-shrink-0" 
              style={{ backgroundColor: player.color }}
              aria-hidden="true"
            />
            
            {/* Name */}
            <span className="flex-1 font-medium text-card-white truncate">
              {player.name}
              {player.isCurrent && <span className="ml-2 text-xs text-gold-400">(you)</span>}
            </span>
            
            {/* Score */}
            <span className="font-serif text-xl font-bold text-gold-400 tabular-nums">
              {player.score}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/**
 * Compact horizontal score bar for top of screen
 */
export function ScoreBar() {
  const players = usePlayersWithScores();
  const { winner } = useScoreTracking();

  return (
    <div className="panel px-4 py-2 overflow-x-auto">
      <div className="flex items-center gap-4 min-w-max">
        {players.map((player, index) => (
          <motion.div
            key={player.id}
            className={`
              flex items-center gap-2 px-3 py-2 rounded-lg
              ${player.isCurrent ? 'bg-gold-500/10 border border-gold-500/30' : 'bg-wood-800/50'}
              ${winner?.id === player.id ? 'ring-1 ring-gold-500/50' : ''}
              whitespace-nowrap
            `}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div 
              className="w-2 h-2 rounded-full flex-shrink-0" 
              style={{ backgroundColor: player.color }}
            />
            <span className="font-medium text-sm text-card-white">{player.name}</span>
            <span className="font-serif font-bold text-gold-400 tabular-nums">{player.score}</span>
            {player.isCurrent && winner?.id === player.id && (
              <Crown className="w-4 h-4 text-gold-400" aria-label="Leader" />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}