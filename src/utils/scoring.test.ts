import { describe, it, expect, beforeEach } from 'vitest';
import {
  calculateScore,
  calculateBaseScore,
  countLetters,
  getLengthBonus,
  calculateSplitScore,
  validateWordStructure,
  getLiveScorePreview,
  LENGTH_BONUS_TABLE,
  MIN_WORD_LENGTH,
  MAX_WORD_LENGTH,
} from './scoring';
import type { Card, ScoreChangerCard, LetterCard } from '../types/cards';

// Helper to create letter cards
const createLetterCard = (letter: string, points: number, isDigraph = false): LetterCard => ({
  id: `card-${letter}`,
  name: letter,
  type: isDigraph ? 'digraph' : 'letter',
  letter,
  frequency: 1,
  points,
  letterCount: isDigraph ? 2 : 1,
  isDigraph,
});

// Helper to create wildcard card
const createWildcardCard = (wildcardType: 'vowel' | 'consonant' | 'any'): Card => ({
  id: `wild-${wildcardType}`,
  name: wildcardType === 'vowel' ? 'USE A VOWEL' : wildcardType === 'consonant' ? 'USE A CONSONANT' : 'USE A LETTER',
  type: 'wildcard',
  wildcardType,
  frequency: 1,
  points: 1,
});

// Helper to create score changer card
const createScoreChangerCard = (changerType: 'double' | 'triple' | 'split'): ScoreChangerCard => ({
  id: `changer-${changerType}`,
  name: changerType === 'double' ? 'DOUBLE IT!' : changerType === 'triple' ? 'TRIPLE IT!' : 'SPLIT IT!',
  type: 'scorechanger',
  changerType,
  frequency: 1,
  points: 0,
});

describe('Scoring Engine', () => {
  describe('countLetters', () => {
    it('counts single letters as 1', () => {
      const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
      expect(countLetters(cards)).toBe(2);
    });

    it('counts digraphs as 2 letters', () => {
      const cards = [createLetterCard('CH', 10, true), createLetterCard('A', 2)];
      expect(countLetters(cards)).toBe(3); // CH=2, A=1
    });

    it('counts wildcards as 1 letter', () => {
      const cards = [createWildcardCard('vowel'), createLetterCard('B', 7)];
      expect(countLetters(cards)).toBe(2);
    });

    it('handles mixed cards', () => {
      const cards = [
        createLetterCard('CH', 10, true),  // 2
        createLetterCard('A', 2),           // 1
        createWildcardCard('any'),          // 1
        createLetterCard('T', 3),           // 1
      ];
      expect(countLetters(cards)).toBe(5);
    });

    it('returns 0 for empty array', () => {
      expect(countLetters([])).toBe(0);
    });
  });

  describe('calculateBaseScore', () => {
    it('sums card points for regular letters', () => {
      const cards = [createLetterCard('A', 2), createLetterCard('B', 7), createLetterCard('C', 5)];
      expect(calculateBaseScore(cards)).toBe(14);
    });

    it('uses digraph points (not 2x letter points)', () => {
      const cards = [createLetterCard('CH', 10, true)]; // CH is 10 pts, not 2x
      expect(calculateBaseScore(cards)).toBe(10);
    });

    it('wildcards always worth 1 point', () => {
      const cards = [createWildcardCard('vowel'), createWildcardCard('consonant')];
      expect(calculateBaseScore(cards)).toBe(2);
    });

    it('score changer cards worth 0 points', () => {
      const cards = [
        createLetterCard('A', 2),
        createScoreChangerCard('double'),
      ];
      expect(calculateBaseScore(cards)).toBe(2);
    });

    it('handles empty array', () => {
      expect(calculateBaseScore([])).toBe(0);
    });
  });

  describe('getLengthBonus', () => {
    it('returns 0 for words shorter than 5 letters', () => {
      expect(getLengthBonus(1)).toBe(0);
      expect(getLengthBonus(2)).toBe(0);
      expect(getLengthBonus(3)).toBe(0);
      expect(getLengthBonus(4)).toBe(0);
    });

    it('returns correct bonus for 5-letter words', () => {
      expect(getLengthBonus(5)).toBe(5);
    });

    it('returns correct bonus for 6-letter words', () => {
      expect(getLengthBonus(6)).toBe(8);
    });

    it('returns correct bonus for 7-letter words', () => {
      expect(getLengthBonus(7)).toBe(10);
    });

    it('returns max bonus (12) for 8+ letter words', () => {
      expect(getLengthBonus(8)).toBe(12);
      expect(getLengthBonus(10)).toBe(12);
      expect(getLengthBonus(15)).toBe(12);
    });

    it('matches LENGTH_BONUS_TABLE', () => {
      Object.entries(LENGTH_BONUS_TABLE).forEach(([key, value]) => {
        expect(getLengthBonus(parseInt(key))).toBe(value);
      });
    });
  });

  describe('calculateSplitScore', () => {
    it('splits evenly among players with no extra splits', () => {
      expect(calculateSplitScore(100, 4, 1)).toBe(25); // 100 / 4 = 25
    });

    it('handles SPLIT IT! stacking (multiply divisor)', () => {
      expect(calculateSplitScore(100, 4, 2)).toBe(13); // 100 / (4*2) = 12.5 -> 13
      expect(calculateSplitScore(100, 4, 3)).toBe(8);  // 100 / (4*3) = 8.33 -> 8
    });

    it('rounds to nearest integer', () => {
      expect(calculateSplitScore(10, 3, 1)).toBe(3);  // 10/3 = 3.33 -> 3
      expect(calculateSplitScore(11, 3, 1)).toBe(4);  // 11/3 = 3.67 -> 4
    });

    it('handles 2 players', () => {
      expect(calculateSplitScore(50, 2, 1)).toBe(25);
      expect(calculateSplitScore(50, 2, 2)).toBe(13); // 50/4 = 12.5 -> 13
    });

    it('handles 6 players', () => {
      expect(calculateSplitScore(120, 6, 1)).toBe(20);
      expect(calculateSplitScore(120, 6, 2)).toBe(10); // 120/12 = 10
    });
  });

  describe('validateWordStructure', () => {
    it('validates minimum word length', () => {
      expect(validateWordStructure('A')).toEqual({ valid: false, reason: 'too_short' });
      expect(validateWordStructure('AB')).toEqual({ valid: true });
    });

    it('validates maximum word length', () => {
      expect(validateWordStructure('A'.repeat(16))).toEqual({ valid: false, reason: 'invalid_characters' });
      expect(validateWordStructure('A'.repeat(15))).toEqual({ valid: true });
    });

    it('rejects non-alphabetic characters', () => {
      expect(validateWordStructure('HELLO1')).toEqual({ valid: false, reason: 'invalid_characters' });
      expect(validateWordStructure('HELLO!')).toEqual({ valid: false, reason: 'invalid_characters' });
      expect(validateWordStructure('HELLO-WORLD')).toEqual({ valid: false, reason: 'invalid_characters' });
    });

    it('accepts valid alphabetic words', () => {
      expect(validateWordStructure('HELLO')).toEqual({ valid: true });
      expect(validateWordStructure('QUICK')).toEqual({ valid: true });
      expect(validateWordStructure('CH')).toEqual({ valid: true });
    });
  });

  describe('getLiveScorePreview', () => {
    it('returns null for empty cards', () => {
      expect(getLiveScorePreview([], null, 2)).toBeNull();
    });

    it('calculates preview without score changer', () => {
      const cards = [createLetterCard('H', 7), createLetterCard('E', 2), createLetterCard('L', 3), createLetterCard('L', 3), createLetterCard('O', 2)];
      const preview = getLiveScorePreview(cards, null, 2);
      expect(preview).not.toBeNull();
      expect(preview!.baseScore).toBe(17);
      expect(preview!.letterCount).toBe(5);
      expect(preview!.lengthBonus).toBe(5);
      expect(preview!.subtotal).toBe(22);
      expect(preview!.modifier).toBe('none');
      expect(preview!.total).toBe(22);
    });

    it('applies DOUBLE IT! modifier', () => {
      const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
      const doubleCard = createScoreChangerCard('double');
      const preview = getLiveScorePreview(cards, doubleCard, 2);
      expect(preview!.modifier).toBe('double');
      expect(preview!.total).toBe(18); // (2+7) * 2 = 18
    });

    it('applies TRIPLE IT! modifier', () => {
      const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
      const tripleCard = createScoreChangerCard('triple');
      const preview = getLiveScorePreview(cards, tripleCard, 2);
      expect(preview!.modifier).toBe('triple');
      expect(preview!.total).toBe(27); // (2+7) * 3 = 27
    });

    it('applies SPLIT IT! modifier', () => {
      const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
      const splitCard = createScoreChangerCard('split');
      const preview = getLiveScorePreview(cards, splitCard, 4);
      expect(preview!.modifier).toBe('split');
      expect(preview!.perPlayer).toBe(2); // 9 / 4 = 2.25 -> 2
    });
  });

  describe('calculateScore (full integration)', () => {
    it('calculates complete score breakdown for simple word', () => {
      const cards = [
        createLetterCard('C', 5),
        createLetterCard('A', 2),
        createLetterCard('T', 3),
      ];
      const result = calculateScore({ cards, scoreChanger: null, word: 'CAT', playerCount: 2 });
      expect(result.breakdown.baseScore).toBe(10);
      expect(result.breakdown.letterCount).toBe(3);
      expect(result.breakdown.lengthBonus).toBe(0);
      expect(result.breakdown.subtotal).toBe(10);
      expect(result.breakdown.modifier).toBe('none');
      expect(result.breakdown.total).toBe(10);
      expect(result.isValid).toBe(true);
    });

    it('includes length bonus for 5+ letter words', () => {
      const cards = [
        createLetterCard('H', 7),
        createLetterCard('E', 2),
        createLetterCard('L', 3),
        createLetterCard('L', 3),
        createLetterCard('O', 2),
      ];
      const result = calculateScore({ cards, scoreChanger: null, word: 'HELLO', playerCount: 2 });
      expect(result.breakdown.baseScore).toBe(17);
      expect(result.breakdown.lengthBonus).toBe(5);
      expect(result.breakdown.total).toBe(22);
    });

    it('counts digraphs as 2 letters for length bonus', () => {
      const cards = [
        createLetterCard('CH', 10, true),
        createLetterCard('A', 2),
        createLetterCard('T', 3),
      ];
      const result = calculateScore({ cards, scoreChanger: null, word: 'CHAT', playerCount: 2 });
      expect(result.breakdown.letterCount).toBe(4); // CH=2, A=1, T=1
      expect(result.breakdown.lengthBonus).toBe(0); // 4 letters = no bonus
    });

    it('applies DOUBLE IT! correctly', () => {
      const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
      const doubleCard = createScoreChangerCard('double');
      const result = calculateScore({ cards, scoreChanger: doubleCard, word: 'AB', playerCount: 2 });
      expect(result.breakdown.modifier).toBe('double');
      expect(result.breakdown.total).toBe(18);
    });

    it('applies TRIPLE IT! correctly', () => {
      const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
      const tripleCard = createScoreChangerCard('triple');
      const result = calculateScore({ cards, scoreChanger: tripleCard, word: 'AB', playerCount: 2 });
      expect(result.breakdown.modifier).toBe('triple');
      expect(result.breakdown.total).toBe(27);
    });

    it('applies SPLIT IT! correctly with perPlayer', () => {
      const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
      const splitCard = createScoreChangerCard('split');
      const result = calculateScore({ cards, scoreChanger: splitCard, word: 'AB', playerCount: 4 });
      expect(result.breakdown.modifier).toBe('split');
      expect(result.breakdown.perPlayer).toBe(2); // 9 / 4 = 2.25 -> 2
      expect(result.breakdown.total).toBe(9); // Total before split
    });

    it('handles multiple SPLIT IT! cards (stacking)', () => {
      // This would be tested via modifierCount in real usage
      const subtotal = 100;
      const playerCount = 4;
      expect(calculateSplitScore(subtotal, playerCount, 1)).toBe(25);
      expect(calculateSplitScore(subtotal, playerCount, 2)).toBe(13);
      expect(calculateSplitScore(subtotal, playerCount, 3)).toBe(8);
    });

    it('wildcards count as 1 letter and 1 point', () => {
      const cards = [
        createLetterCard('C', 5),
        createWildcardCard('vowel'), // stands for A
        createLetterCard('T', 3),
      ];
      const result = calculateScore({ cards, scoreChanger: null, word: 'CAT', playerCount: 2 });
      expect(result.breakdown.baseScore).toBe(9); // 5 + 1 + 3
      expect(result.breakdown.letterCount).toBe(3);
      expect(result.breakdown.total).toBe(9);
    });
  });
});