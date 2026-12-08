/**
 * TailSpin Game State Hooks
 * Convenience hooks for common game state patterns
 */

import { useState, useCallback } from 'react';
import { useGameStore } from '../stores/gameStore';
import { useSettingsStore } from '../stores/settingsStore';
import { getLiveScorePreview } from '../utils/scoring';
import { validateWord } from '../utils/dictionary';

/**
 * Hook for current player info
 */
export function useCurrentPlayer() {
  return useGameStore(state => state.players[state.currentPlayerIndex]);
}

/**
 * Hook for all players with scores
 */
export function usePlayersWithScores() {
  const players = useGameStore(state => state.players);
  const scores = useGameStore(state => state.scores);
  const currentPlayerIndex = useGameStore(state => state.currentPlayerIndex);
  
  return players.map((player, index) => ({
    ...player,
    score: scores[player.id] || 0,
    isCurrent: index === currentPlayerIndex,
  }));
}

/**
 * Hook for game status summary
 */
export function useGameStatus() {
  const phase = useGameStore(state => state.phase);
  const turnNumber = useGameStore(state => state.turnNumber);
  const turnPhase = useGameStore(state => state.turnPhase);
  const drawPileCount = useGameStore(state => state.drawPileCount);
  const currentPlayer = useCurrentPlayer();
  
  return {
    phase,
    turnNumber,
    turnPhase,
    drawPileCount,
    currentPlayer,
    isGameOver: phase === 'gameover',
    isPlaying: phase === 'playing',
    isSetup: phase === 'setup',
  };
}

/**
 * Hook for word formation state
 */
export function useWordFormation() {
  const currentWord = useGameStore(state => state.currentWord);
  const pendingScore = useGameStore(state => state.pendingScore);
  const pendingGameChanger = useGameStore(state => state.pendingGameChanger);
  const addCard = useGameStore(state => state.addCardToWord);
  const removeCard = useGameStore(state => state.removeCardFromWord);
  const clearWord = useGameStore(state => state.clearCurrentWord);
  const setScoreChanger = useGameStore(state => state.setScoreChanger);
  const validate = useGameStore(state => state.validateCurrentWord);
  const submit = useGameStore(state => state.submitWord);
  const confirmScore = useGameStore(state => state.confirmScore);
  const players = useGameStore(state => state.players);
  
  // Live score preview
  const liveScore = getLiveScorePreview(
    currentWord.cards,
    currentWord.scoreChanger,
    players.length
  );
  
  // Passive mode: can submit whenever we have cards and a valid word
  const canSubmit = currentWord.cards.length > 0 && 
    currentWord.isValid;
  
  return {
    currentWord,
    pendingScore,
    liveScore,
    canSubmit,
    addCard,
    removeCard,
    clearWord,
    setScoreChanger,
    validate,
    submit,
    confirmScore,
    pendingGameChanger,
  };
}

/**
 * Hook for turn actions
 */
export function useTurnActions() {
  const selectAction = useGameStore(state => state.selectAction);
  const rollDie = useGameStore(state => state.rollDie);
  const nextTurn = useGameStore(state => state.nextTurn);
  const playGameChanger = useGameStore(state => state.playGameChanger);
  const playNoWay = useGameStore(state => state.playNoWay);
  const resolveGameChanger = useGameStore(state => state.resolveGameChanger);
  const drawCards = useGameStore(state => state.drawCards);
  const exchangeCards = useGameStore(state => state.exchangeCards);
  const rolledDieValue = useGameStore(state => state.rolledDieValue);
  const selectedAction = useGameStore(state => state.selectedAction);
  const pendingGameChanger = useGameStore(state => state.pendingGameChanger);
  const pendingNoWay = useGameStore(state => state.pendingNoWay);
  const turnPhase = useGameStore(state => state.turnPhase);
  
  return {
    selectAction,
    rollDie,
    nextTurn,
    playGameChanger,
    playNoWay,
    resolveGameChanger,
    drawCards,
    exchangeCards,
    rolledDieValue,
    selectedAction,
    pendingGameChanger,
    pendingNoWay,
    turnPhase,
  };
}

/**
 * Hook for score tracking
 */
export function useScoreTracking() {
  const scores = useGameStore(state => state.scores);
  const roundScores = useGameStore(state => state.roundScores);
  const players = useGameStore(state => state.players);
  
  const getPlayerScore = (playerId: string) => scores[playerId] || 0;
  
  const sortedPlayers = [...players].sort((a, b) => 
    (scores[b.id] || 0) - (scores[a.id] || 0)
  );
  
  const winner = sortedPlayers[0];
  
  const totalWords = roundScores.length;
  const highestWord = roundScores.reduce((max, round) => 
    !max || round.breakdown.total > max.breakdown.total ? round : max, 
    null as typeof roundScores[0] | null
  );
  
  return {
    scores,
    roundScores,
    getPlayerScore,
    sortedPlayers,
    winner,
    totalWords,
    highestWord,
  };
}

/**
 * Hook for toast notifications
 */
export function useToasts() {
  const toasts = useGameStore(state => state.toasts);
  const addToast = useGameStore(state => state.addToast);
  const removeToast = useGameStore(state => state.removeToast);
  
  return { toasts, addToast, removeToast };
}

/**
 * Hook for rules modal
 */
export function useRulesModal() {
  const showRules = useGameStore(state => state.showRules);
  const toggleRules = useGameStore(state => state.toggleRules);
  
  return { showRules, toggleRules };
}

/**
 * Hook for challenge feature
 */
export function useChallenge() {
  const showChallenge = useGameStore(state => state.showChallenge);
  const lastWordToChallenge = useGameStore(state => state.lastWordToChallenge);
  const challengeLastWord = useGameStore(state => state.challengeLastWord);
  const dismissChallenge = useGameStore(state => state.dismissChallenge);
  
  return { showChallenge, lastWordToChallenge, challengeLastWord, dismissChallenge };
}

/**
 * Hook for game lifecycle
 */
export function useGameLifecycle() {
  const startGame = useGameStore(state => state.startGame);
  const endGame = useGameStore(state => state.endGame);
  const resetGame = useGameStore(state => state.resetGame);
  const phase = useGameStore(state => state.phase);
  
  return { startGame, endGame, resetGame, phase };
}

/**
 * Hook for settings
 */
export function useSettings() {
  const reducedMotion = useSettingsStore(state => state.reducedMotion);
  const highContrast = useSettingsStore(state => state.highContrast);
  const showCardPoints = useSettingsStore(state => state.showCardPoints);
  const showLiveScore = useSettingsStore(state => state.showLiveScore);
  const autoValidate = useSettingsStore(state => state.autoValidate);
  const confirmWordSubmit = useSettingsStore(state => state.confirmWordSubmit);
  const soundEnabled = useSettingsStore(state => state.soundEnabled);
  const soundVolume = useSettingsStore(state => state.soundVolume);
  const useMWFallback = useSettingsStore(state => state.useMWFallback);
  
  return {
    reducedMotion,
    highContrast,
    showCardPoints,
    showLiveScore,
    autoValidate,
    confirmWordSubmit,
    soundEnabled,
    soundVolume,
    useMWFallback,
  };
}

/**
 * Hook for async word validation with debouncing
 */
export function useWordValidation() {
  const [validationState, setValidationState] = useState<{
    pending: boolean;
    result: Awaited<ReturnType<typeof validateWord>> | null;
  }>({ pending: false, result: null });

  const validate = useCallback(async (word: string) => {
    if (!word.trim()) {
      setValidationState({ pending: false, result: { valid: false, source: 'local', reason: 'too_short' } });
      return;
    }
    
    setValidationState(prev => ({ ...prev, pending: true }));
    
    try {
      const result = await validateWord(word);
      setValidationState({ pending: false, result });
    } catch (error) {
      setValidationState({ 
        pending: false, 
        result: { valid: false, source: 'local', reason: 'not_found' } 
      });
    }
  }, []);

  return { validationState, validate };
}