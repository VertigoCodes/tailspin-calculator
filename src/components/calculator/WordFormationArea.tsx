/**
 * TailSpin Word Formation Area
 * Drag-and-drop, click, and keyboard input for forming words
 */

import { useRef, useCallback, useEffect, useState, type DragEvent, type KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2 } from 'lucide-react';
import { DraggableCard } from '../shared/GameCard';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { useSettings } from '../../hooks/useGameState';
import type { Card, ScoreChangerCard } from '../../types/cards';

interface WordFormationAreaProps {
  availableCards: Card[];
  onAddCard: (card: Card) => void;
  onRemoveCard: (index: number) => void;
  onSetScoreChanger: (card: ScoreChangerCard | null) => void;
  onSubmitWord: () => void;
  canSubmit: boolean;
  isValidating: boolean;
  validationMessage?: string;
  liveScore: ReturnType<typeof import('../../utils/scoring').getLiveScorePreview>;
  selectedAction: ReturnType<typeof import('../../stores/gameStore').useSelectedAction>;
}

export function WordFormationArea({
  availableCards,
  onAddCard,
  onRemoveCard,
  onSetScoreChanger: _onSetScoreChanger,
  onSubmitWord,
  canSubmit,
  isValidating,
  validationMessage,
  liveScore,
  selectedAction,
}: WordFormationAreaProps) {
  const wordRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputMode, setInputMode] = useState<'cards' | 'keyboard'>('cards');
  const [keyboardWord, setKeyboardWord] = useState('');
  const { showLiveScore } = useSettings();

  // Handle drag over
  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  // Handle drop
  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    try {
      const data = e.dataTransfer.getData('application/json');
      if (data) {
        const card: Card = JSON.parse(data);
        onAddCard(card);
      }
    } catch {}
  }, [onAddCard]);

  // Handle keyboard input
  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && keyboardWord.trim() && canSubmit) {
      onSubmitWord();
      setKeyboardWord('');
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      setKeyboardWord('');
      inputRef.current?.blur();
    }
  }, [keyboardWord, canSubmit, onSubmitWord]);

  // Auto-focus input when in keyboard mode
  useEffect(() => {
    if (inputMode === 'keyboard') {
      inputRef.current?.focus();
    }
  }, [inputMode]);

  return (
    <div className="panel p-4 sm:p-6 min-h-[200px] flex flex-col">
      {/* Mode Toggle */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs text-wood-400 uppercase tracking-wider">Input Mode</span>
        <div className="flex bg-wood-800/50 rounded-lg p-1">
          <Button
            variant={inputMode === 'cards' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setInputMode('cards')}
            className="px-3 py-1.5"
          >
            Cards
          </Button>
          <Button
            variant={inputMode === 'keyboard' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setInputMode('keyboard')}
            className="px-3 py-1.5"
          >
            Keyboard
          </Button>
        </div>
      </div>

      {/* Word Formation Area */}
      <div
        ref={wordRef}
        className={`
          flex-1 flex flex-wrap items-center justify-center gap-2 min-h-[120px]
          p-4 rounded-xl border-2 border-dashed transition-all duration-200
          ${selectedAction === 'make_word'
            ? 'border-gold-500/50 bg-gold-500/5'
            : 'border-wood-600/50 bg-wood-800/30'}
        `}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        role="list"
        aria-label="Word formation area"
      >
        <AnimatePresence>
          {availableCards.map((card, index) => (
            <DraggableCard
              key={`${card.id}-${index}`}
              card={card}
              size="md"
              onDragStart={(e, c) => {
                e.dataTransfer.setData('application/json', JSON.stringify(c));
                e.dataTransfer.effectAllowed = 'move';
              }}
              className="cursor-grab active:cursor-grabbing"
            >
              <button
                type="button"
                onClick={() => onRemoveCard(index)}
                className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500/90 text-white text-xs flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                aria-label="Remove card"
              >
                <X className="w-3 h-3" />
              </button>
            </DraggableCard>
          ))}
        </AnimatePresence>

        {availableCards.length === 0 && (
          <div className="text-center text-wood-500 py-8 w-full">
            <p className="font-medium">Drag cards here or switch to Keyboard mode</p>
            <p className="text-sm mt-1">Click cards below to add them</p>
          </div>
        )}
      </div>

      {/* Keyboard Input Mode */}
      {inputMode === 'keyboard' && (
        <div className="mt-4">
          <Input
            ref={inputRef}
            type="text"
            value={keyboardWord}
            onChange={e => setKeyboardWord(e.target.value.toUpperCase())}
            onKeyDown={handleKeyDown}
            placeholder="Type word and press Enter..."
            className="text-center text-2xl font-serif tracking-widest"
            maxLength={15}
            autoComplete="off"
            spellCheck={false}
          />
          <p className="text-xs text-wood-400 text-center mt-1">
            Press Enter to submit, Escape to clear
          </p>
        </div>
      )}

      {/* Live Score Display */}
      {showLiveScore && liveScore && (
        <motion.div
          className="mt-4 p-4 bg-wood-800/50 rounded-xl border border-wood-600/50"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-baseline justify-center gap-4 flex-wrap">
            <div className="text-center">
              <p className="text-xs text-wood-400 uppercase tracking-wider">Base</p>
              <p className="font-serif text-2xl font-bold text-gold-400">{liveScore.baseScore}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-wood-400 uppercase tracking-wider">Letters</p>
              <p className="font-serif text-2xl font-bold text-gold-400">{liveScore.letterCount}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-wood-400 uppercase tracking-wider">Length Bonus</p>
              <p className="font-serif text-2xl font-bold text-green-400">+{liveScore.lengthBonus}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-wood-400 uppercase tracking-wider">Subtotal</p>
              <p className="font-serif text-2xl font-bold text-gold-400">{liveScore.subtotal}</p>
            </div>
            {liveScore.modifier !== 'none' && (
              <motion.div
                className="text-center"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
              >
                <p className="text-xs text-wood-400 uppercase tracking-wider">
                  {liveScore.modifier === 'double' ? '×2' : liveScore.modifier === 'triple' ? '×3' : 'Split'}
                </p>
                <p className="font-serif text-2xl font-bold text-red-400">
                  {liveScore.modifier === 'split' ? liveScore.perPlayer : liveScore.total}
                </p>
              </motion.div>
            )}
          </div>
          <div className="mt-3 text-center">
            <p className="font-serif text-3xl font-bold text-gold-300">
              {liveScore.modifier === 'split'
                ? `${liveScore.perPlayer} each`
                : `Total: ${liveScore.total}`}
            </p>
          </div>
        </motion.div>
      )}

      {/* Validation Message */}
      {validationMessage && (
        <motion.div
          className="mt-3 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-sm text-center"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {isValidating ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Validating...
            </span>
          ) : (
            validationMessage
          )}
        </motion.div>
      )}

      {/* Available Cards */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-wood-400 uppercase tracking-wider">Available Cards</span>
          {inputMode === 'cards' && availableCards.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setInputMode('keyboard')}>
              Switch to Keyboard
            </Button>
          )}
        </div>
        <div
          className="flex flex-wrap gap-2 justify-center"
          role="list"
          aria-label="Available letter cards"
        >
          {availableCards.map((card, index) => (
            <DraggableCard
              key={`${card.id}-${index}`}
              card={card}
              size="md"
              onDragStart={(e, c) => {
                e.dataTransfer.setData('application/json', JSON.stringify(c));
                e.dataTransfer.effectAllowed = 'move';
              }}
              onClick={() => onAddCard(card)}
              className="cursor-pointer transition-transform hover:scale-105 active:scale-95"
            />
          ))}
        </div>
      </div>
    </div>
  );
}