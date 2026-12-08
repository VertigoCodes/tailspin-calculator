/**
 * TailSpin Game Type Definitions
 * Game state, players, turns, and scoring types
 */

import type { Card, ScoreChangerCard, GameChangerCard } from './cards';
import type { ScoreBreakdown } from './scoring';

export interface Player {
  id: string;
  name: string;
  color: string;
  score?: number; // Optional score for game results
}

export interface RoundScore {
  id: string;
  playerId: string;
  playerName: string;
  turn: number;
  word: string;
  cards: Card[];
  breakdown: ScoreBreakdown;
  timestamp: number;
}

export type GamePhase = 'setup' | 'playing' | 'gameover';
export type TurnPhase = 'start' | 'gamechanger' | 'action' | 'scoring' | 'end';

export type TurnAction = 
  | 'make_word' 
  | 'roll_draw' 
  | 'roll_exchange' 
  | 'skip';

export interface FormingWord {
  cards: Card[];
  text: string;
  isValid: boolean;
  validationMessage?: string;
  liveScore: ScoreBreakdown | null;
  scoreChanger: ScoreChangerCard | null;
}

export interface PendingScore {
  breakdown: ScoreBreakdown;
  wordText: string;
  cards: Card[];
  playerId: string;
  playerName: string;
  turn: number;
  drawPileCount: number;
  discardPileCount: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  duration?: number;
}

export interface GameState {
  // Players
  players: Player[];
  currentPlayerIndex: number;
  
  // Game flow
  phase: GamePhase;
  turnNumber: number;
  turnPhase: TurnPhase;
  
  // Scores
  scores: Record<string, number>;
  roundScores: RoundScore[];
  
  // Deck tracking (counts only)
  drawPileCount: number;
  discardPileCount: number;
  
  // Current turn
  pendingGameChanger: GameChangerCard | null;
  pendingNoWay: boolean;
  selectedAction: TurnAction | null;
  rolledDieValue: number | null;
  
  // Pending score (awaiting confirmation before committing)
  pendingScore: PendingScore | null;
  
  // Word being formed
  currentWord: FormingWord;
  
  // UI state
  toasts: ToastMessage[];
  showRules: boolean;
  showChallenge: boolean;
  lastWordToChallenge: RoundScore | null;
}

export interface GameActions {
  // Game lifecycle
  startGame: (playerNames: string[]) => void;
  endGame: () => void;
  resetGame: () => void;
  
  // Turn management
  nextTurn: () => void;
  selectAction: (action: TurnAction) => void;
  rollDie: () => number;
  
  // Game Changer cards
  playGameChanger: (card: GameChangerCard) => void;
  playNoWay: () => void;
  resolveGameChanger: () => void;
  
  // Word formation
  addCardToWord: (card: Card) => void;
  removeCardFromWord: (index: number) => void;
  clearCurrentWord: () => void;
  setScoreChanger: (card: ScoreChangerCard | null) => void;
  validateCurrentWord: () => Promise<void>;
  submitWord: () => Promise<void>;
  confirmScore: () => void;
  
  // Deck management
  drawCards: (count: number) => Card[];
  exchangeCards: (count: number) => void;
  
  // Challenges
  challengeLastWord: () => void;
  dismissChallenge: () => void;
  
  // Toasts
  addToast: (message: string, type?: ToastMessage['type'], duration?: number) => void;
  removeToast: (id: string) => void;
  
  // Rules modal
  toggleRules: () => void;
}

export type GameStore = GameState & GameActions;

/**
 * Player colors for UI distinction
 */
export const PLAYER_COLORS = [
  '#e74c3c', // Red
  '#3498db', // Blue
  '#2ecc71', // Green
  '#f39c12', // Orange
  '#9b59b6', // Purple
  '#1abc9c', // Teal
] as const;

/**
 * Default player names
 */
export const DEFAULT_PLAYER_NAMES = [
  'Player 1',
  'Player 2',
  'Player 3',
  'Player 4',
  'Player 5',
  'Player 6',
] as const;