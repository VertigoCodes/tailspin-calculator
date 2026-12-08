/**
 * TailSpin Game Store (Zustand)
 * Complete game state management
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { GameState, GameStore, Player, RoundScore, TurnAction, ToastMessage } from '../types/game';
import type { Card, ScoreChangerCard, GameChangerCard } from '../types/cards';

// Simple UUID generator (no external dependency)
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

const PLAYER_COLORS = [
  '#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c',
];

const DEFAULT_PLAYER_NAMES = [
  'Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6',
];

const INITIAL_STATE: GameState = {
  players: [],
  currentPlayerIndex: 0,
  phase: 'setup',
  turnNumber: 0,
  turnPhase: 'start',
  scores: {},
  roundScores: [],
  drawPileCount: 110,
  discardPileCount: 0,
  pendingGameChanger: null,
  pendingNoWay: false,
  selectedAction: null,
  rolledDieValue: null,
  pendingScore: null,
  currentWord: {
    cards: [],
    text: '',
    isValid: false,
    liveScore: null,
    scoreChanger: null,
  },
  toasts: [],
  showRules: false,
  showChallenge: false,
  lastWordToChallenge: null,
};

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      // ========================================================================
      // Game Lifecycle
      // ========================================================================
      startGame: (playerNames: string[]) => {
        const players: Player[] = playerNames.map((name, index) => ({
          id: generateId(),
          name: name || DEFAULT_PLAYER_NAMES[index],
          color: PLAYER_COLORS[index % PLAYER_COLORS.length],
        }));

        const scores: Record<string, number> = {};
        players.forEach(p => { scores[p.id] = 0; });

        // Draw a starter card from the deck to begin the first word
        const starterCard: Card = {
          id: 'starter-0',
          name: 'A',
          type: 'letter',
          letter: 'A',
          frequency: 1,
          points: 2,
          letterCount: 1,
          isDigraph: false,
        };

        set({
          players,
          currentPlayerIndex: 0,
          phase: 'playing',
          turnNumber: 1,
          turnPhase: 'start',
          scores,
          roundScores: [],
          drawPileCount: 110 - (players.length * 11) - 1, // 11 cards per player + 1 starter
          discardPileCount: 1, // starter card is face up
          pendingGameChanger: null,
          pendingNoWay: false,
          selectedAction: null,
          rolledDieValue: null,
          pendingScore: null,
          currentWord: {
            cards: [starterCard],
            text: starterCard.letter,
            isValid: false,
            liveScore: null,
            scoreChanger: null,
          },
          toasts: [],
          showRules: false,
          showChallenge: false,
          lastWordToChallenge: null,
        });

        get().addToast(`Game started! Starter card: ${starterCard.letter}. ${players[0].name}'s turn`, 'info');
      },

      endGame: () => {
        set({ phase: 'gameover', turnPhase: 'end' });
        const { players, scores } = get();
        const winner = players.reduce((max, p) => (scores[p.id] > scores[max.id] ? p : max), players[0]);
        get().addToast(`Game Over! ${winner.name} wins with ${scores[winner.id]} points!`, 'success');
      },

      resetGame: () => {
        set(INITIAL_STATE);
      },

      // ========================================================================
      // Turn Management
      // ========================================================================
      nextTurn: () => {
        const { players, currentPlayerIndex, turnNumber } = get();
        const nextIndex = (currentPlayerIndex + 1) % players.length;
        
        set({
          currentPlayerIndex: nextIndex,
          turnNumber: nextIndex === 0 ? turnNumber + 1 : turnNumber,
          turnPhase: 'start',
          selectedAction: null,
          rolledDieValue: null,
          pendingGameChanger: null,
          pendingNoWay: false,
          currentWord: {
            cards: [],
            text: '',
            isValid: false,
            liveScore: null,
            scoreChanger: null,
          },
        });

        const nextPlayer = players[nextIndex];
        get().addToast(`${nextPlayer.name}'s turn`, 'info');
      },

      selectAction: (action: TurnAction) => {
        const { pendingGameChanger } = get();
        
        // If a game changer was played, cannot choose roll actions
        if (pendingGameChanger && (action === 'roll_draw' || action === 'roll_exchange')) {
          get().addToast('Cannot roll after playing a Game Changer!', 'warning');
          return;
        }

        set({ 
          selectedAction: action,
          turnPhase: 'action',
        });

        if (action === 'roll_draw' || action === 'roll_exchange') {
          const value = get().rollDie();
          set({ rolledDieValue: value });
        }
      },

      rollDie: () => {
        const value = Math.floor(Math.random() * 6) + 1;
        return value;
      },

      // ========================================================================
      // Game Changer Cards
      // ========================================================================
      playGameChanger: (card: GameChangerCard) => {
        const { turnPhase, pendingGameChanger } = get();
        
        if (turnPhase !== 'start' && turnPhase !== 'gamechanger') {
          get().addToast('Game Changers can only be played at start of turn', 'warning');
          return;
        }

        if (pendingGameChanger) {
          get().addToast('A Game Changer is already pending', 'warning');
          return;
        }

        set({ 
          pendingGameChanger: card,
          turnPhase: 'gamechanger',
        });

        const { currentPlayerIndex, players } = get();
        const currentPlayer = players[currentPlayerIndex];
        
        const messages: Record<string, string> = {
          switch: `🎲 ${currentPlayer.name} played SWITCH IT! — Rolling die...`,
          ditch: `🎲 ${currentPlayer.name} played DITCH IT! — Rolling die...`,
          noway: `🛑 ${currentPlayer.name} played NO WAY!`,
        };
        
        get().addToast(messages[card.changerType] || `${currentPlayer.name} played ${card.name}!`, 'info');
      },

      playNoWay: () => {
        const { pendingGameChanger, currentPlayerIndex, players } = get();
        
        if (!pendingGameChanger) {
          get().addToast('No Game Changer to cancel', 'warning');
          return;
        }

        const currentPlayer = players[currentPlayerIndex];
        
        set({ 
          pendingNoWay: true,
          pendingGameChanger: null,
        });

        get().addToast(`🛑 ${currentPlayer.name} played NO WAY! — ${pendingGameChanger.name} cancelled!`, 'success');
      },

      resolveGameChanger: () => {
        const { pendingGameChanger, pendingNoWay, rolledDieValue, currentPlayerIndex, players } = get();
        
        if (!pendingGameChanger || pendingNoWay) {
          // Cancelled or no game changer
          set({ 
            pendingGameChanger: null, 
            pendingNoWay: false,
            rolledDieValue: null,
            turnPhase: 'start',
          });
          return;
        }

        const currentPlayer = players[currentPlayerIndex];
        
        switch (pendingGameChanger.changerType) {
          case 'switch':
            get().addToast(`🔄 ${currentPlayer.name} swaps ${rolledDieValue} cards with another player`, 'info');
            break;
          case 'ditch':
            get().addToast(`🗑️ ${currentPlayer.name} gives away ${rolledDieValue} cards`, 'info');
            break;
        }

        set({ 
          pendingGameChanger: null, 
          rolledDieValue: null,
          turnPhase: 'start',
        });
      },

      // ========================================================================
      // Word Formation
      // ========================================================================
      addCardToWord: (card: Card) => {
        const { currentWord } = get();
        
        // Don't allow game changers in word
        if (card.type === 'gamechanger') return;
        
        // Don't allow duplicate score changers
        if (card.type === 'scorechanger' && currentWord.cards.some(c => c.type === 'scorechanger')) {
          get().addToast('Only one Score Changer per word', 'warning');
          return;
        }

        const newCards = [...currentWord.cards, card];
        
        set({ 
          currentWord: {
            ...currentWord,
            cards: newCards,
          },
        });
      },

      removeCardFromWord: (index: number) => {
        const { currentWord } = get();
        const newCards = currentWord.cards.filter((_, i) => i !== index);
        
        set({ 
          currentWord: {
            ...currentWord,
            cards: newCards,
          },
        });
      },

      clearCurrentWord: () => {
        set({ 
          currentWord: {
            cards: [],
            text: '',
            isValid: false,
            liveScore: null,
            scoreChanger: null,
          },
        });
      },

      setScoreChanger: (card: ScoreChangerCard | null) => {
        const { currentWord } = get();
        
        // Remove existing score changer if any
        const filteredCards = currentWord.cards.filter(c => c.type !== 'scorechanger');
        
        const newCards = card ? [...filteredCards, card] : filteredCards;
        
        set({ 
          currentWord: {
            ...currentWord,
            cards: newCards,
            scoreChanger: card,
          },
        });
      },

      validateCurrentWord: async () => {
        const { currentWord } = get();
        // Validation will be handled by the component using the dictionary hook
        // This just updates the text representation
        const wordCards = currentWord.cards.filter(c => c.type !== 'gamechanger');
        const text = wordCards.map(c => {
          if (c.type === 'letter' || c.type === 'digraph') return c.letter;
          if (c.type === 'wildcard') return '*';
          return '';
        }).join('');
        
        set({ 
          currentWord: {
            ...currentWord,
            text,
          },
        });
      },

      submitWord: async () => {
        const { 
          currentWord, 
          currentPlayerIndex, 
          players, 
          drawPileCount,
          discardPileCount,
          turnNumber 
        } = get();

        const currentPlayer = players[currentPlayerIndex];
        const wordCards = currentWord.cards.filter(c => c.type !== 'gamechanger');
        
        if (wordCards.length === 0) {
          get().addToast('No cards in word!', 'warning');
          return;
        }

        // Import validation dynamically to avoid circular dependency
        const { validateWord } = await import('../utils/dictionary');
        const { calculateScore } = await import('../utils/scoring');
        
        const wordText = currentWord.text.replace(/\*/g, ''); // Remove wildcards for validation
        
        // Validate word
        const validation = await validateWord(wordText);
        
        if (!validation.valid) {
          get().addToast(`Invalid word: ${validation.reason || 'Not in dictionary'}`, 'error');
          set({ 
            currentWord: { ...currentWord, isValid: false, validationMessage: validation.reason },
          });
          return;
        }

        // Calculate score (do NOT commit yet - wait for confirmScore)
        const scoreChanger = currentWord.cards.find(c => c.type === 'scorechanger') as ScoreChangerCard | null;
        const breakdown = calculateScore({
          cards: wordCards,
          scoreChanger,
          word: wordText,
          playerCount: players.length,
        });

        // Store pending score for confirmation
        set({
          currentWord: {
            ...currentWord,
            isValid: true,
            validationMessage: undefined,
            liveScore: breakdown,
            scoreChanger: scoreChanger || null,
          },
          pendingScore: {
            breakdown,
            wordText: wordText.toUpperCase(),
            cards: wordCards,
            playerId: currentPlayer.id,
            playerName: currentPlayer.name,
            turn: turnNumber,
            drawPileCount: drawPileCount - wordCards.length,
            discardPileCount: discardPileCount + wordCards.length,
          },
        });

        // Show score toast
        const modifierText = breakdown.modifier !== 'none' 
          ? ` (${breakdown.modifier.toUpperCase()}!)` 
          : '';
        const pointsEarned = breakdown.perPlayer ?? breakdown.total;
        get().addToast(
          `✅ ${currentPlayer.name} played "${wordText.toUpperCase()}" for ${pointsEarned} pts${modifierText}! Confirm to end turn.`, 
          'success'
        );
      },

      confirmScore: () => {
        const { pendingScore, scores, roundScores, players, currentPlayerIndex } = get();
        
        if (!pendingScore) {
          get().addToast('No pending score to confirm', 'warning');
          return;
        }

        const { breakdown, wordText, cards, playerId, playerName, turn, drawPileCount: newDrawCount, discardPileCount: newDiscardCount } = pendingScore;
        
        // Commit scores
        const newScores = { ...scores };
        const pointsEarned = breakdown.perPlayer ?? breakdown.total;
        
        if (breakdown.modifier === 'split') {
          players.forEach(p => {
            newScores[p.id] = (newScores[p.id] || 0) + breakdown.perPlayer!;
          });
        } else {
          newScores[playerId] = (newScores[playerId] || 0) + pointsEarned;
        }

        // Create round score record
        const roundScore: RoundScore = {
          id: generateId(),
          playerId,
          playerName,
          turn,
          word: wordText,
          cards,
          breakdown,
          timestamp: Date.now(),
        };

        // Advance to next player
        const nextIndex = (currentPlayerIndex + 1) % players.length;
        const nextPlayer = players[nextIndex];

        // Update state
        set({
          scores: newScores,
          roundScores: [...roundScores, roundScore],
          drawPileCount: newDrawCount,
          discardPileCount: newDiscardCount,
          currentPlayerIndex: nextIndex,
          turnNumber: nextIndex === 0 ? turn + 1 : turn,
          turnPhase: 'start',
          selectedAction: null,
          rolledDieValue: null,
          pendingGameChanger: null,
          pendingNoWay: false,
          currentWord: {
            cards: [],
            text: '',
            isValid: false,
            validationMessage: undefined,
            liveScore: null,
            scoreChanger: null,
          },
          pendingScore: null,
          lastWordToChallenge: roundScore,
        });

        get().addToast(`${nextPlayer.name}'s turn`, 'info');

        // Check game end condition (deck exhausted)
        if (newDrawCount <= 0) {
          get().endGame();
        }
      },

      // ========================================================================
      // Deck Management (counts only)
      // ========================================================================
      drawCards: (count: number) => {
        const { drawPileCount, discardPileCount } = get();
        let newDrawCount = drawPileCount;
        let newDiscardCount = discardPileCount;
        
        if (newDrawCount < count) {
          // Reshuffle discard into draw
          newDrawCount += newDiscardCount;
          newDiscardCount = 0;
        }
        
        newDrawCount -= count;
        
        set({ 
          drawPileCount: newDrawCount,
          discardPileCount: newDiscardCount,
        });
        
        // Return dummy cards (not tracked individually)
        return Array.from({ length: count }, (_, i) => ({
          id: `drawn_${i}`,
          name: 'CARD',
          type: 'letter' as const,
          letter: '?',
          points: 0,
          letterCount: 1,
          isDigraph: false,
          frequency: 1,
        }));
      },

      exchangeCards: (count: number) => {
        const { drawPileCount, discardPileCount } = get();
        // Cards go to discard, new cards drawn from draw pile
        const newDiscardCount = discardPileCount + count;
        let newDrawCount = drawPileCount - count;
        
        if (newDrawCount < 0) {
          newDrawCount = 0;
        }
        
        set({ 
          drawPileCount: newDrawCount,
          discardPileCount: newDiscardCount,
        });
      },

      // ========================================================================
      // Challenges
      // ========================================================================
      challengeLastWord: () => {
        const { lastWordToChallenge } = get();
        if (lastWordToChallenge) {
          set({ showChallenge: true });
        }
      },

      dismissChallenge: () => {
        set({ showChallenge: false, lastWordToChallenge: null });
      },

      // ========================================================================
      // Toasts
      // ========================================================================
      addToast: (message: string, type: ToastMessage['type'] = 'info', duration = 3000) => {
        const id = generateId();
        const toast: ToastMessage = { id, message, type, duration };
        
        set(state => ({ toasts: [...state.toasts, toast] }));
        
        // Auto-remove
        setTimeout(() => {
          get().removeToast(id);
        }, duration);
      },

      removeToast: (id: string) => {
        set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }));
      },

      // ========================================================================
      // Rules Modal
      // ========================================================================
      toggleRules: () => {
        set(state => ({ showRules: !state.showRules }));
      },
    }),
    {
      name: 'tailspin-game-state',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist essential game state
        players: state.players,
        currentPlayerIndex: state.currentPlayerIndex,
        phase: state.phase,
        turnNumber: state.turnNumber,
        scores: state.scores,
        roundScores: state.roundScores,
        drawPileCount: state.drawPileCount,
        discardPileCount: state.discardPileCount,
      }),
    }
  )
);

/**
 * Selector hooks for common use cases
 */
export const useCurrentPlayer = () => useGameStore(state => state.players[state.currentPlayerIndex]);
export const usePlayerScores = () => useGameStore(state => state.scores);
export const useRoundScores = () => useGameStore(state => state.roundScores);
export const useGamePhase = () => useGameStore(state => state.phase);
export const useTurnPhase = () => useGameStore(state => state.turnPhase);
export const useCurrentWord = () => useGameStore(state => state.currentWord);
export const useToasts = () => useGameStore(state => state.toasts);
export const usePendingGameChanger = () => useGameStore(state => state.pendingGameChanger);
export const useSelectedAction = () => useGameStore(state => state.selectedAction);
export const useRolledDieValue = () => useGameStore(state => state.rolledDieValue);
export const useDrawPileCount = () => useGameStore(state => state.drawPileCount);
export const useShowRules = () => useGameStore(state => state.showRules);
export const useShowChallenge = () => useGameStore(state => state.showChallenge);
export const useLastWordToChallenge = () => useGameStore(state => state.lastWordToChallenge);
export const usePendingScore = () => useGameStore(state => state.pendingScore);
export const useConfirmScore = () => useGameStore(state => state.confirmScore);