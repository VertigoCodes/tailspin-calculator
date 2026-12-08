/**
 * TailSpin Main Game Screen
 * Combines all game components
 */

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, SkipForward } from 'lucide-react';
import { Layout } from '../layout';
import { PlayerScores, ScoreBar } from './PlayerScores';
import { TurnActions } from './TurnActions';
import { WordFormationArea } from '../calculator/WordFormationArea';
import { ScoreBreakdownModal } from '../calculator/ScoreBreakdown';
import { useGameStore } from '../../stores/gameStore';
import { useCurrentPlayer, useGameStatus, useWordFormation, useChallenge } from '../../hooks/useGameState';
import { GameOver } from './GameOver';
import { GameSetup } from './GameSetup';
import { Button } from '../shared/Button';
import { Modal } from '../shared/Modal';
import { RulesReference } from '../rules/RulesReference';

export function GameScreen() {
  const {
    phase: _phase,
    players: _players,
    currentPlayerIndex: _currentPlayerIndex,
    turnNumber,
    drawPileCount,
    discardPileCount: _discardPileCount,
    pendingGameChanger,
    roundScores: _roundScores,
    showRules,
    toggleRules,
    addCardToWord,
    removeCardFromWord,
    setScoreChanger,
    submitWord: _submitWord,
    clearCurrentWord,
    validateCurrentWord: _validateCurrentWord,
    selectedAction: _selectedAction,
    challengeLastWord: _challengeLastWord,
    dismissChallenge: _dismissChallenge,
    lastWordToChallenge: _lastWordToChallenge,
    showChallenge: _showChallenge,
  } = useGameStore();

  const { isPlaying: _isPlaying, isGameOver, isSetup } = useGameStatus();
  const currentPlayer = useCurrentPlayer();
  const {
    currentWord: wordState,
    pendingScore,
    liveScore,
    canSubmit,
    addCard: _addCard,
    removeCard: _removeCard,
    validate: _validate,
    submit,
    confirmScore,
  } = useWordFormation();
  
  const { showChallenge: challengeOpen, challengeLastWord: _doChallenge, dismissChallenge: doDismiss, lastWordToChallenge: challengeWord } = useChallenge();
  
  const [_showWordValidator, _setShowWordValidator] = useState(false);

  // Available cards for selection (simplified - shows all card types)
  // In a real implementation, this would be the player's hand
  const availableCards = useAvailableCards() as import('../../types/cards').Card[];

  // Handle word submission - validates, calculates score, shows breakdown modal
  const handleSubmitWord = useCallback(async () => {
    if (!canSubmit) return;
    await submit();
  }, [canSubmit, submit]);

  // Handle score breakdown confirmation - commits score and advances turn
  const handleConfirmScore = useCallback(() => {
    confirmScore();
  }, [confirmScore]);

  const handleCancelScore = useCallback(() => {
    // Cancel just clears the pending score without committing
    clearCurrentWord();
  }, [clearCurrentWord]);

  // Render based on phase
  if (isSetup) {
    return <GameSetup />;
  }

  if (isGameOver) {
    return <GameOver />;
  }

  return (
    <Layout>
      {/* Top Bar - Turn Info & Deck */}
      <motion.div className="mb-4" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: currentPlayer?.color }} />
              <span className="font-medium text-card-white">{currentPlayer?.name}</span>
              <span className="text-xs bg-gold-500/20 text-gold-300 px-2 py-0.5 rounded">Turn {turnNumber}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Deck Count */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-wood-800/50 rounded-lg border border-wood-700">
              <span className="font-mono text-gold-400 tabular-nums">{drawPileCount}</span>
              <span className="text-xs text-wood-400">cards</span>
            </div>
            
            {/* Rules Button */}
            <Button variant="ghost" size="sm" onClick={toggleRules} leftIcon={<HelpCircle className="w-4 h-4" />}>
              Rules
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Score Bar */}
      <ScoreBar />

      {/* Main Game Area */}
      <div className="grid lg:grid-cols-12 gap-4">
        {/* Left: Word Formation + Turn Actions */}
        <div className="lg:col-span-7 space-y-4">
          {/* Game Changer Notification */}
          {pendingGameChanger && (
            <motion.div className="p-3 bg-felt-700/50 rounded-xl border border-felt-500" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
              <p className="font-medium text-felt-100 flex items-center gap-2">
                <span className="animate-pulse">⚡</span>
                Game Changer played: {pendingGameChanger?.name}
              </p>
            </motion.div>
          )}

          {/* Word Formation Area */}
          <WordFormationArea
            availableCards={availableCards}
            onAddCard={addCardToWord}
            onRemoveCard={removeCardFromWord}
            onSetScoreChanger={setScoreChanger}
            onSubmitWord={handleSubmitWord}
            onClearCards={clearCurrentWord}
            canSubmit={canSubmit}
            isValidating={wordState.isValid && !wordState.validationMessage}
            validationMessage={wordState.validationMessage}
            liveScore={liveScore}
          />
          
          {/* End Turn Button */}
          {pendingScore && (
            <div className="mt-4">
              <Button variant="accent" size="lg" fullWidth onClick={handleConfirmScore} leftIcon={<SkipForward className="w-5 h-5" />}>
                Confirm Score & End Turn
              </Button>
              <p className="text-xs text-wood-400 text-center mt-2">
                Score pending: {pendingScore.breakdown.total} pts. Confirm to add to {pendingScore.playerName}'s total and end turn.
              </p>
            </div>
          )}
        </div>

        {/* Right: Player Scores + Turn Actions */}
        <div className="lg:col-span-5 space-y-4">
          <PlayerScores />
          <TurnActions />
        </div>
      </div>

      {/* Challenge Word Modal */}
      <AnimatePresence>
        {challengeOpen && challengeWord && (
          <Modal
            isOpen={challengeOpen}
            onClose={doDismiss}
            title="Challenge Word"
            size="md"
          >
            <WordValidator word={challengeWord.word} onClose={doDismiss} />
          </Modal>
        )}
      </AnimatePresence>

      {/* Score Breakdown Modal */}
      <AnimatePresence>
        {pendingScore && (
          <ScoreBreakdownModal
            breakdown={pendingScore.breakdown}
            word={pendingScore.wordText}
            playerName={pendingScore.playerName}
            onConfirm={handleConfirmScore}
            onCancel={handleCancelScore}
            isValid={wordState.isValid}
            validationMessage={wordState.validationMessage}
          />
        )}
      </AnimatePresence>

      {/* Rules Modal */}
      <AnimatePresence>
        {showRules && (
          <Modal
            isOpen={showRules}
            onClose={toggleRules}
            title="Rules Reference"
            size="full"
            closeOnOverlayClick
          >
            <RulesReference />
          </Modal>
        )}
      </AnimatePresence>
    </Layout>
  );
}

// Helper: Get available cards for UI (simplified)
function useAvailableCards() {
  // In a real implementation, this would come from game state
  // For now, return a representative sample
  const sampleCards = [
    { id: 'A', name: 'A', type: 'letter' as const, letter: 'A', frequency: 7, points: 2, letterCount: 1, isDigraph: false },
    { id: 'E', name: 'E', type: 'letter' as const, letter: 'E', frequency: 9, points: 2, letterCount: 1, isDigraph: false },
    { id: 'T', name: 'T', type: 'letter' as const, letter: 'T', frequency: 4, points: 3, letterCount: 1, isDigraph: false },
    { id: 'R', name: 'R', type: 'letter' as const, letter: 'R', frequency: 4, points: 5, letterCount: 1, isDigraph: false },
    { id: 'N', name: 'N', type: 'letter' as const, letter: 'N', frequency: 3, points: 4, letterCount: 1, isDigraph: false },
    { id: 'S', name: 'S', type: 'letter' as const, letter: 'S', frequency: 4, points: 4, letterCount: 1, isDigraph: false },
    { id: 'CH', name: 'CH', type: 'digraph' as const, letter: 'CH', frequency: 1, points: 10, letterCount: 2, isDigraph: true },
    { id: 'SH', name: 'SH', type: 'digraph' as const, letter: 'SH', frequency: 1, points: 10, letterCount: 2, isDigraph: true },
    { id: 'WILD_V', name: 'USE A VOWEL', type: 'wildcard' as const, wildcardType: 'vowel' as const, frequency: 3, points: 1, letterCount: 1 },
    { id: 'WILD_C', name: 'USE A CONSONANT', type: 'wildcard' as const, wildcardType: 'consonant' as const, frequency: 3, points: 1, letterCount: 1 },
    { id: 'DBL', name: 'DOUBLE IT!', type: 'scorechanger' as const, changerType: 'double' as const, frequency: 2, points: 0, letterCount: 0 },
    { id: 'TPL', name: 'TRIPLE IT!', type: 'scorechanger' as const, changerType: 'triple' as const, frequency: 2, points: 0, letterCount: 0 },
    { id: 'SPL', name: 'SPLIT IT!', type: 'scorechanger' as const, changerType: 'split' as const, frequency: 3, points: 0, letterCount: 0 },
  ];
  return sampleCards;
}

/**
 * Word Validator Component for Challenge Feature
 */
function WordValidator({ word, onClose }: { word: string; onClose: () => void }) {
  const [result, setResult] = useState<{
    pending: boolean;
    valid: boolean;
    definition?: string[];
    reason?: string;
  }>({ pending: true, valid: false });

  useEffect(() => {
    let mounted = true;
    const validateWordAsync = async () => {
      const { validateWord } = await import('../../utils/dictionary');
      const validation = await validateWord(word);
      if (mounted) setResult({ pending: false, ...validation });
    };
    validateWordAsync();
    return () => { mounted = false; };
  }, [word]);

  if (result.pending) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-wood-300">Validating word...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className={`
        p-4 rounded-xl text-center ${
          result.valid 
            ? 'bg-green-500/10 border border-green-500/30' 
            : 'bg-red-500/10 border border-red-500/30'
        }
      `}>
        <div className="flex items-center justify-center gap-2 mb-2">
          {result.valid ? (
            <svg className="w-8 h-8 text-green-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          ) : (
            <svg className="w-8 h-8 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          )}
          <span className="font-serif text-2xl font-bold uppercase tracking-wider text-card-white">
            {word.toUpperCase()}
          </span>
        </div>
        <p className={result.valid ? 'text-green-300' : 'text-red-300'}>
          {result.valid ? '✅ Valid word' : `❌ Invalid: ${result.reason || 'Not found in dictionary'}`}
        </p>
      </div>

      {result.definition && result.valid && (
        <div className="p-4 bg-wood-800/50 rounded-xl border border-wood-700">
          <h4 className="font-medium text-gold-400 mb-2">Definition</h4>
          <ul className="text-wood-200 text-sm space-y-1 list-disc list-inside">
            {result.definition.slice(0, 3).map((def, i) => (
              <li key={i}>{def}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex justify-end">
        <Button variant="primary" onClick={onClose}>Close</Button>
      </div>
    </div>
  );
}