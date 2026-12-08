/**
 * TailSpin Turn Actions Component
 * Four action buttons for each turn
 */

import { motion } from 'framer-motion';
import { Dice1, RefreshCw, SkipForward, Zap } from 'lucide-react';
import { Button } from '../shared/Button';
import { useTurnActions } from '../../hooks/useGameState';
import { useCurrentPlayer } from '../../hooks/useGameState';
import type { GameChangerCard } from '../../types/cards';

export function TurnActions() {
  const {
    selectAction,
    nextTurn,
    playGameChanger,
    playNoWay,
    resolveGameChanger,
    selectedAction,
    pendingGameChanger,
    pendingNoWay,
    rolledDieValue,
    turnPhase,
  } = useTurnActions();
  
  const currentPlayer = useCurrentPlayer();

  const isRolling = turnPhase === 'action' && (selectedAction === 'roll_draw' || selectedAction === 'roll_exchange');

  // Type guard for pendingGameChanger
  const hasPendingGameChanger = pendingGameChanger !== null;

  return (
    <div className="panel p-4">
      {/* Game Changer Quick Play */}
      {(turnPhase === 'start' || turnPhase === 'gamechanger') && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-wood-300 mb-2 flex items-center gap-2">
            <Zap className="w-4 h-4 text-gold-400" />
            Game Changers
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
                disabled={hasPendingGameChanger || pendingNoWay || (turnPhase !== 'start' && turnPhase !== 'gamechanger')}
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
              {hasPendingGameChanger ? 'Waiting for die roll...' : 'Cancelled!'}
            </motion.p>
          )}
        </div>
      )}

      {/* Die Roll Result */}
      {isRolling && rolledDieValue && (
        <motion.div
          className="mb-4 p-4 bg-wood-800/50 rounded-xl border border-gold-500/30 text-center"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15, stiffness: 200 }}
        >
          <p className="text-sm text-wood-300 mb-1">You rolled:</p>
          <span className="font-serif text-5xl font-bold text-gold-400">{rolledDieValue}</span>
        </motion.div>
      )}

      {/* Turn Phase: Resolve Game Changer */}
      {hasPendingGameChanger && rolledDieValue && !pendingNoWay && turnPhase === 'gamechanger' && (
        <motion.div className="mb-4 p-4 bg-felt-700/50 rounded-xl border border-felt-500">
          <p className="font-medium text-felt-100 mb-2">
            {pendingGameChanger!.changerType === 'switch' 
              ? `Swap ${rolledDieValue} cards with another player`
              : `Give away ${rolledDieValue} cards`
            }
          </p>
          <Button variant="primary" onClick={resolveGameChanger} fullWidth>
            Done
          </Button>
        </motion.div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {/* 1. Make Word */}
        <Button
          variant={selectedAction === 'make_word' ? 'accent' : 'primary'}
          size="lg"
          onClick={() => selectAction('make_word')}
          disabled={hasPendingGameChanger || (turnPhase !== 'start' && turnPhase !== 'gamechanger' && turnPhase !== 'action')}
          className="h-20 flex flex-col gap-1"
        >
          <span className="flex items-center justify-center gap-1">
            <span className="text-2xl">📝</span>
            <span>Make Word</span>
          </span>
          <span className="text-xs opacity-75">Use cards in hand</span>
        </Button>

        {/* 2. Roll & Draw */}
        <Button
          variant={selectedAction === 'roll_draw' ? 'accent' : 'secondary'}
          size="lg"
          onClick={() => selectAction('roll_draw')}
          disabled={hasPendingGameChanger || (turnPhase !== 'start' && turnPhase !== 'gamechanger' && turnPhase !== 'action')}
          className="h-20 flex flex-col gap-1"
        >
          <span className="flex items-center justify-center gap-1">
            <Dice1 className="w-5 h-5" />
            <span>Roll & Draw</span>
          </span>
          <span className="text-xs opacity-75">Roll die, draw cards, make word</span>
        </Button>

        {/* 3. Roll & Exchange */}
        <Button
          variant={selectedAction === 'roll_exchange' ? 'accent' : 'secondary'}
          size="lg"
          onClick={() => selectAction('roll_exchange')}
          disabled={hasPendingGameChanger || (turnPhase !== 'start' && turnPhase !== 'gamechanger' && turnPhase !== 'action')}
          className="h-20 flex flex-col gap-1"
        >
          <span className="flex items-center justify-center gap-1">
            <RefreshCw className="w-5 h-5" />
            <span>Roll & Exchange</span>
          </span>
          <span className="text-xs opacity-75">Roll die, exchange cards, no word</span>
        </Button>

        {/* 4. Skip Turn */}
        <Button
          variant={selectedAction === 'skip' ? 'accent' : 'ghost'}
          size="lg"
          onClick={() => selectAction('skip')}
          disabled={turnPhase !== 'start' && turnPhase !== 'gamechanger' && turnPhase !== 'action'}
          className="h-20 flex flex-col gap-1"
        >
          <span className="flex items-center justify-center gap-1">
            <SkipForward className="w-5 h-5" />
            <span>Skip Turn</span>
          </span>
          <span className="text-xs opacity-75">Pass without action</span>
        </Button>
      </div>

      {/* Next Turn / End Turn */}
      {(selectedAction === 'skip' || (selectedAction && !isRolling)) && (
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          onClick={nextTurn}
          className="mt-4"
          leftIcon={<SkipForward className="w-5 h-5" />}
        >
          {selectedAction === 'skip' ? 'End Turn' : 'Confirm & End Turn'}
        </Button>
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
            {selectedAction && (
              <span className="text-xs bg-gold-500/20 text-gold-300 px-2 py-0.5 rounded">
                {getActionLabel(selectedAction)}
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function getActionLabel(action: string): string {
  switch (action) {
    case 'make_word': return 'Making a Word';
    case 'roll_draw': return 'Roll & Draw';
    case 'roll_exchange': return 'Roll & Exchange';
    case 'skip': return 'Skipping Turn';
    default: return '';
  }
}