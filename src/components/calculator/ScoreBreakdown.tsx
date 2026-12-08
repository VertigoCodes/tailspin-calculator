/**
 * TailSpin Score Breakdown Component
 * Animated score calculation display
 */

import { motion } from 'framer-motion';
import { X, CheckCircle, AlertTriangle } from 'lucide-react';
import type { ScoreBreakdown } from '../../types/scoring';

interface ScoreBreakdownProps {
  breakdown: ScoreBreakdown;
  word: string;
  playerName: string;
  onConfirm: () => void;
  onCancel: () => void;
  isValid: boolean;
  validationMessage?: string;
}

export function ScoreBreakdownModal({
  breakdown,
  word,
  playerName,
  onConfirm,
  onCancel,
  isValid,
  validationMessage,
}: ScoreBreakdownProps) {
  const formatNumber = (n: number) => n.toLocaleString();

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onCancel}
    >
      <motion.div
        className="w-full max-w-md bg-wood-900 border border-wood-700 rounded-2xl shadow-[0_25px_50px_rgba(0,0,0,0.5)] overflow-hidden"
        onClick={e => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-wood-700">
          <div>
            <h2 className="font-serif text-2xl font-bold text-gold-400">Score Breakdown</h2>
            <p className="text-sm text-wood-300">{playerName} played <span className="font-mono uppercase">"{word}"</span></p>
          </div>
          <button
            onClick={onCancel}
            className="p-1 text-wood-400 hover:text-gold-400 hover:bg-white/5 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Word & Validation Status */}
          <div className={`p-4 rounded-xl text-center ${isValid ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
            <div className="flex items-center justify-center gap-2 mb-2">
              {isValid ? (
                <CheckCircle className="w-6 h-6 text-green-400" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-red-400" />
              )}
              <span className="font-serif text-xl font-bold uppercase tracking-wider text-card-white">{word}</span>
            </div>
            {!isValid && validationMessage && (
              <p className="text-sm text-red-300">{validationMessage}</p>
            )}
          </div>

          {/* Score Steps */}
          <div className="space-y-3">
            {/* Step 1: Base Score */}
            <ScoreStep
              label="Base Score"
              detail={breakdown.baseScore > 0 ? breakdown.cards?.map(c => `${c.name}:${c.points}`).join(' + ') : '—'}
              value={breakdown.baseScore}
              icon="🃏"
            />

            {/* Step 2: Length Bonus */}
            <ScoreStep
              label={`Length Bonus (${breakdown.letterCount} letters)`}
              detail={breakdown.letterCount >= 5 ? getLengthBonusDetail(breakdown.letterCount) : 'Words < 5 letters: no bonus'}
              value={breakdown.lengthBonus}
              icon="📏"
              color="text-green-400"
              animate={breakdown.lengthBonus > 0}
            />

            {/* Step 3: Subtotal */}
            <ScoreStep
              label="Subtotal"
              value={breakdown.subtotal}
              icon="➕"
              highlight
            />

            {/* Step 4: Modifier */}
            {breakdown.modifier !== 'none' && (
              <motion.div
                className="p-4 rounded-xl bg-gold-500/10 border border-gold-500/30"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: 'spring', damping: 20, stiffness: 200 }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{getModifierIcon(breakdown.modifier)}</span>
                    <div>
                      <p className="text-sm text-wood-400">{getModifierLabel(breakdown.modifier, breakdown.modifierCount)}</p>
                      <p className="text-sm text-gold-300">
                        {breakdown.modifier === 'split' 
                          ? `Divided among ${breakdown.playerCount} players × ${breakdown.modifierCount}`
                          : `Multiplier: ${breakdown.modifier === 'double' ? '×2' : '×3'}`}
                      </p>
                    </div>
                  </div>
                  <span className="font-serif text-2xl font-bold text-gold-400">
                    {breakdown.modifier === 'split' ? '÷' : '×'}
                    {breakdown.modifier === 'split' 
                      ? breakdown.playerCount * breakdown.modifierCount
                      : breakdown.modifier === 'double' ? '2' : '3'}
                  </span>
                </div>
              </motion.div>
            )}

            {/* Final Total */}
            <motion.div
              className={`p-5 rounded-xl text-center font-serif text-4xl font-bold ${breakdown.modifier === 'split' ? 'bg-green-500/10 border border-green-500/30 text-green-400' : 'bg-gold-500/10 border border-gold-500/30 text-gold-400'}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, type: 'spring', damping: 20, stiffness: 200 }}
            >
              {breakdown.modifier === 'split' ? (
                <>
                  <div className="text-2xl mb-1">{formatNumber(breakdown.perPlayer || 0)}</div>
                  <div className="text-sm text-wood-300">points each</div>
                  <div className="text-xs text-wood-400 mt-1">
                    ({breakdown.playerCount} players × {breakdown.modifierCount} split{breakdown.modifierCount > 1 ? 's' : ''})
                  </div>
                </>
              ) : (
                <>
                  <div className="text-3xl">{formatNumber(breakdown.total)}</div>
                  <div className="text-sm text-wood-300">total points</div>
                </>
              )}
            </motion.div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-wood-700 flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-6 py-2.5 text-wood-300 hover:text-gold-400 hover:bg-white/5 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={!isValid}
            className="px-6 py-2.5 bg-gold-500 text-wood-950 font-bold rounded-lg hover:bg-gold-400 active:bg-gold-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Add to Score
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface ScoreStepProps {
  label: string;
  detail?: string;
  value: number;
  icon: string;
  color?: string;
  highlight?: boolean;
  animate?: boolean;
}

function ScoreStep({ label, detail, value, icon, color = 'text-gold-400', highlight = false, animate = false }: ScoreStepProps) {
  return (
    <motion.div
      className={`flex items-center justify-between p-4 rounded-xl ${highlight ? 'bg-gold-500/10 border border-gold-500/30' : 'bg-wood-800/50 border border-wood-600/50'}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: animate ? 0.2 : 0, type: 'spring', damping: 25, stiffness: 200 }}
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="text-sm text-wood-400">{label}</p>
          {detail && <p className="text-xs text-wood-500 font-mono">{detail}</p>}
        </div>
      </div>
      <span className={`font-serif text-2xl font-bold ${color}`}>{value >= 0 ? '+' : ''}{value}</span>
    </motion.div>
  );
}

function getLengthBonusDetail(letters: number): string {
  if (letters >= 8) return '8+ letters: +12';
  if (letters >= 7) return '7 letters: +10';
  if (letters >= 6) return '6 letters: +8';
  if (letters >= 5) return '5 letters: +5';
  return 'No bonus';
}

function getModifierLabel(modifier: string, count: number): string {
  switch (modifier) {
    case 'double': return 'DOUBLE IT!';
    case 'triple': return 'TRIPLE IT!';
    case 'split': return `SPLIT IT!${count > 1 ? ` ×${count}` : ''}`;
    default: return '';
  }
}

function getModifierIcon(modifier: string): string {
  switch (modifier) {
    case 'double': return '✦';
    case 'triple': return '✦✦';
    case 'split': return '➗';
    default: return '';
  }
}