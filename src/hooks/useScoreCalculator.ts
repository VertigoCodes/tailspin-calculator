/**
 * TailSpin Score Calculator Hook
 * Real-time score calculation for word formation
 */

import { useState, useCallback, useMemo } from 'react';
import type { Card, ScoreChangerCard } from '../types/cards';
import { 
  calculateScore, 
  getLiveScorePreview, 
  countLetters, 
  calculateBaseScore,
  canFormWord,
  formatScoreBreakdown 
} from '../utils/scoring';
import { validateWord } from '../utils/dictionary';
import type { ScoreBreakdown } from '../types/scoring';

interface UseScoreCalculatorOptions {
  playerCount: number;
  autoValidate?: boolean;
}

interface UseScoreCalculatorReturn {
  // State
  cards: Card[];
  scoreChanger: ScoreChangerCard | null;
  wordText: string;
  liveScore: ScoreBreakdown | null;
  validation: {
    pending: boolean;
    result: Awaited<ReturnType<typeof validateWord>> | null;
  };
  
  // Actions
  addCard: (card: Card) => void;
  removeCard: (index: number) => void;
  clearCards: () => void;
  setScoreChanger: (card: ScoreChangerCard | null) => void;
  setWordText: (text: string) => void;
  validateNow: () => Promise<void>;
  calculateFinalScore: () => ScoreBreakdown | null;
  
  // Computed
  canFormWord: boolean;
  letterCount: number;
  baseScore: number;
  formattedBreakdown: string[];
}

export function useScoreCalculator({
  playerCount,
}: UseScoreCalculatorOptions): UseScoreCalculatorReturn {
  const [cards, setCards] = useState<Card[]>([]);
  const [scoreChanger, setScoreChangerState] = useState<ScoreChangerCard | null>(null);
  const [wordText, setWordTextState] = useState('');
  const [validation, setValidation] = useState<{
    pending: boolean;
    result: Awaited<ReturnType<typeof validateWord>> | null;
  }>({ pending: false, result: null });

  // Live score preview (computed)
  const liveScore = useMemo(() => 
    getLiveScorePreview(cards, scoreChanger, playerCount),
    [cards, scoreChanger, playerCount]
  );

  // Computed values
  const letterCount = useMemo(() => countLetters(cards), [cards]);
  const baseScore = useMemo(() => calculateBaseScore(cards), [cards]);
  const canForm = useMemo(() => canFormWord(cards), [cards]);

  // Add card to word
  const addCard = useCallback((card: Card) => {
    setCards(prev => {
      // Don't allow game changers
      if (card.type === 'gamechanger') return prev;
      
      // Don't allow duplicate score changers
      if (card.type === 'scorechanger' && prev.some(c => c.type === 'scorechanger')) {
        return prev;
      }
      
      return [...prev, card];
    });
  }, []);

  // Remove card from word
  const removeCard = useCallback((index: number) => {
    setCards(prev => prev.filter((_, i) => i !== index));
  }, []);

  // Clear all cards
  const clearCards = useCallback(() => {
    setCards([]);
    setScoreChangerState(null);
    setWordText('');
    setValidation({ pending: false, result: null });
  }, []);

  // Set score changer
  const setScoreChanger = useCallback((card: ScoreChangerCard | null) => {
    setScoreChangerState(card);
    setCards(prev => {
      const filtered = prev.filter(c => c.type !== 'scorechanger');
      return card ? [...filtered, card] : filtered;
    });
  }, []);

  // Set word text (for keyboard input)
  const setWordText = useCallback((text: string) => {
    setWordTextState(text);
  }, []);

  // Validate current word
  const validateNow = useCallback(async () => {
    if (!wordText.trim()) {
      setValidation({ pending: false, result: { valid: false, source: 'local', reason: 'too_short' } });
      return;
    }
    
    setValidation(prev => ({ ...prev, pending: true }));
    
    try {
      const result = await validateWord(wordText);
      setValidation({ pending: false, result });
    } catch (error) {
      setValidation({ 
        pending: false, 
        result: { valid: false, source: 'local', reason: 'not_found' } 
      });
    }
  }, [wordText]);

  // Auto-validate on word text change
  // (Debounced in practice, but keeping simple for now)
  // useEffect(() => {
  //   if (autoValidate && wordText.length >= 2) {
  //     const timeout = setTimeout(validateNow, 300);
  //     return () => clearTimeout(timeout);
  //   }
  // }, [wordText, autoValidate, validateNow]);

  // Calculate final score for submission
  const calculateFinalScore = useCallback((): ScoreBreakdown | null => {
    if (!canForm || !wordText.trim()) return null;
    
    const wordCards = cards.filter(c => c.type !== 'gamechanger');
    
    return calculateScore({
      cards: wordCards,
      scoreChanger,
      word: wordText,
      playerCount,
    });
  }, [cards, scoreChanger, wordText, playerCount, canForm]);

  // Formatted breakdown for display
  const formattedBreakdown = useMemo(() => 
    liveScore ? formatScoreBreakdown(liveScore) : [],
    [liveScore]
  );

  return {
    // State
    cards,
    scoreChanger,
    wordText,
    liveScore,
    validation,
    
    // Actions
    addCard,
    removeCard,
    clearCards,
    setScoreChanger,
    setWordText,
    validateNow,
    calculateFinalScore,
    
    // Computed
    canFormWord: canForm,
    letterCount,
    baseScore,
    formattedBreakdown,
  };
}