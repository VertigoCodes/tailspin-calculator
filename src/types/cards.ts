/**
 * TailSpin Card Type Definitions
 * Complete type system for all 110 cards in the deck
 */

export type CardType = 'letter' | 'digraph' | 'wildcard' | 'scorechanger' | 'gamechanger';

export type WildcardType = 'vowel' | 'consonant' | 'any';
export type ScoreChangerType = 'double' | 'triple' | 'split';
export type GameChangerType = 'switch' | 'ditch' | 'noway';

export interface BaseCard {
  id: string;
  name: string;
  type: CardType;
  frequency: number;
}

export interface LetterCard extends BaseCard {
  type: 'letter' | 'digraph';
  letter: string;
  points: number;
  letterCount: 1 | 2;
  isDigraph: boolean;
}

export interface WildcardCard extends BaseCard {
  type: 'wildcard';
  wildcardType: WildcardType;
  points: 1;
  letterCount: 1;
}

export interface ScoreChangerCard extends BaseCard {
  type: 'scorechanger';
  changerType: ScoreChangerType;
  points: 0;
  letterCount: 0;
}

export interface GameChangerCard extends BaseCard {
  type: 'gamechanger';
  changerType: GameChangerType;
  points: 0;
  letterCount: 0;
}

export type Card = LetterCard | WildcardCard | ScoreChangerCard | GameChangerCard;

/**
 * Type guards for narrowing card types
 */
export function isLetterCard(card: Card): card is LetterCard {
  return card.type === 'letter' || card.type === 'digraph';
}

export function isDigraph(card: Card): card is LetterCard {
  return card.type === 'digraph';
}

export function isWildcard(card: Card): card is WildcardCard {
  return card.type === 'wildcard';
}

export function isScoreChanger(card: Card): card is ScoreChangerCard {
  return card.type === 'scorechanger';
}

export function isGameChanger(card: Card): card is GameChangerCard {
  return card.type === 'gamechanger';
}

/**
 * Card category helpers
 */
export function getCardCategory(card: Card): string {
  switch (card.type) {
    case 'letter':
      return 'Letter';
    case 'digraph':
      return 'Digraph';
    case 'wildcard':
      return 'Wildcard';
    case 'scorechanger':
      return 'Score Changer';
    case 'gamechanger':
      return 'Game Changer';
    default:
      return 'Unknown';
  }
}

export function getCardColor(card: Card): string {
  switch (card.type) {
    case 'letter':
    case 'digraph':
      return 'text-wood-900 bg-card-cream border-wood-300';
    case 'wildcard':
      return 'text-wood-900 bg-gold-100 border-gold-300';
    case 'scorechanger':
      return 'text-white bg-wood-600 border-wood-400';
    case 'gamechanger':
      return 'text-white bg-felt-700 border-felt-500';
    default:
      return 'text-wood-900 bg-card-cream border-wood-300';
  }
}

/**
 * Deck composition constants
 */
export const DECK_COMPOSITION = {
  totalCards: 110,
  letterAndDigraphCount: 92,
  wildcardCount: 10,
  scoreChangerCount: 7,
  gameChangerCount: 8,
} as const;

/**
 * Digraph cards (count as 2 letters for length bonus)
 */
export const DIGRAPHS = ['CH', 'EE', 'ER', 'IN', 'OO', 'QU', 'SH', 'ST', 'TH'] as const;
export type Digraph = (typeof DIGRAPHS)[number];

export function isDigraphLetter(letter: string): letter is Digraph {
  return DIGRAPHS.includes(letter as Digraph);
}

/**
 * Vowel letters for USE A VOWEL wildcard
 */
export const VOWELS = ['A', 'E', 'I', 'O', 'U'] as const;
export type Vowel = (typeof VOWELS)[number];

export function isVowel(letter: string): letter is Vowel {
  return VOWELS.includes(letter as Vowel);
}

/**
 * Consonant letters for USE A CONSONANT wildcard
 */
export const CONSONANTS = [
  'B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M',
  'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z'
] as const;
export type Consonant = (typeof CONSONANTS)[number];

export function isConsonant(letter: string): letter is Consonant {
  return CONSONANTS.includes(letter as Consonant);
}