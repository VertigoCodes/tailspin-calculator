/**
 * TailSpin Scoring Engine
 * Pure functions for calculating word scores
 * All functions are side-effect free and fully testable
 */

import type { Card, ScoreChangerCard } from '../types';
import { isLetterCard } from '../types/cards';
import type { ScoreBreakdown, CalculateScoreParams } from '../types/scoring';
import { getLengthBonus, calculateSplitScore, MIN_WORD_LENGTH } from '../types/scoring';

/**
 * Count total letters in a word (digraphs count as 2)
 */
export function countLetters(cards: Card[]): number {
  return cards.reduce((total, card) => {
    if (isLetterCard(card)) {
      return total + card.letterCount;
    }
    // Wildcards count as 1 letter
    if (card.type === 'wildcard') {
      return total + 1;
    }
    // Score/Game changers don't count as letters
    return total;
  }, 0);
}

/**
 * Calculate base score from cards (sum of points)
 * Wildcards always worth 1 point
 */
export function calculateBaseScore(cards: Card[]): number {
  return cards.reduce((total, card) => total + card.points, 0);
}

/**
 * Resolve wildcards in a word to actual letters for validation
 * Returns the word with wildcards replaced by placeholder
 */
export function resolveWordText(cards: Card[]): string {
  return cards
    .filter(card => card.type !== 'scorechanger' && card.type !== 'gamechanger')
    .map(card => {
      if (isLetterCard(card)) {
        return card.letter;
      }
      if (card.type === 'wildcard') {
        // Use a generic placeholder for validation
        // Actual letter substitution happens in UI
        return '*';
      }
      return '';
    })
    .join('');
}

/**
 * Calculate length bonus based on letter count
 */
export function getLengthBonusForCount(letterCount: number): number {
  return getLengthBonus(letterCount);
}

/**
 * Main score calculation function
 * Pure function - no side effects
 */
export function calculateScore(params: CalculateScoreParams): ScoreBreakdown {
  const { cards, scoreChanger, word: _word, playerCount } = params;
  
  // Filter out game changers - they don't contribute to word score
  const wordCards = cards.filter(c => c.type !== 'gamechanger');
  
  // Calculate base score (sum of card points)
  const baseScore = calculateBaseScore(wordCards);
  
  // Count letters (digraphs = 2, wildcards = 1)
  const letterCount = countLetters(wordCards);
  
  // Get length bonus
  const lengthBonus = getLengthBonusForCount(letterCount);
  
  // Subtotal before modifiers
  const subtotal = baseScore + lengthBonus;
  
  // Determine modifier
  let modifier: ScoreBreakdown['modifier'] = 'none';
  let modifierCount = 0;
  let total = subtotal;
  let perPlayer: number | undefined;
  
  if (scoreChanger) {
    switch (scoreChanger.changerType) {
      case 'double':
        modifier = 'double';
        modifierCount = 1;
        total = subtotal * 2;
        break;
      case 'triple':
        modifier = 'triple';
        modifierCount = 1;
        total = subtotal * 3;
        break;
      case 'split':
        modifier = 'split';
        modifierCount = 1; // Could be multiple if stacking
        total = calculateSplitScore(subtotal, playerCount, modifierCount);
        perPlayer = total;
        break;
    }
  }
  
  return {
    baseScore,
    letterCount,
    lengthBonus,
    subtotal,
    modifier,
    modifierCount,
    playerCount,
    total,
    perPlayer,
  };
}

/**
 * Calculate score with multiple SPLIT IT! cards (stacking)
 */
export function calculateScoreWithSplitStack(
  cards: Card[],
  splitCount: number,
  playerCount: number
): ScoreBreakdown {
  const wordCards = cards.filter(c => c.type !== 'gamechanger');
  const baseScore = calculateBaseScore(wordCards);
  const letterCount = countLetters(wordCards);
  const lengthBonus = getLengthBonusForCount(letterCount);
  const subtotal = baseScore + lengthBonus;
  
  const total = calculateSplitScore(subtotal, playerCount, splitCount);
  
  return {
    baseScore,
    letterCount,
    lengthBonus,
    subtotal,
    modifier: 'split',
    modifierCount: splitCount,
    playerCount,
    total,
    perPlayer: total,
  };
}

/**
 * Validate word meets minimum requirements
 */
export function validateWordStructure(word: string, cards: Card[]): {
  valid: boolean;
  message?: string;
} {
  // Must have at least 2 letters
  const letterCount = countLetters(cards.filter(c => c.type !== 'gamechanger'));
  
  if (letterCount < MIN_WORD_LENGTH) {
    return {
      valid: false,
      message: `Word must be at least ${MIN_WORD_LENGTH} letters long`,
    };
  }
  
  // Must have at least one letter/digraph card (not just wildcards)
  const hasRealLetter = cards.some(c => isLetterCard(c));
  if (!hasRealLetter) {
    return {
      valid: false,
      message: 'Word must contain at least one letter card',
    };
  }
  
  // Word text must not be empty
  if (!word || word.trim().length === 0) {
    return {
      valid: false,
      message: 'Word cannot be empty',
    };
  }
  
  return { valid: true };
}

/**
 * Get score preview for live calculation (without validation)
 */
export function getLiveScorePreview(
  cards: Card[],
  scoreChanger: ScoreChangerCard | null,
  playerCount: number
): ScoreBreakdown | null {
  const wordCards = cards.filter(c => c.type !== 'gamechanger');
  
  if (wordCards.length === 0) {
    return null;
  }
  
  // Create a dummy word for structure validation
  const dummyWord = resolveWordText(wordCards);
  const structureCheck = validateWordStructure(dummyWord, wordCards);
  
  if (!structureCheck.valid) {
    return null;
  }
  
  return calculateScore({
    cards: wordCards,
    scoreChanger,
    word: dummyWord,
    playerCount,
  });
}

/**
 * Format score breakdown for display
 */
export function formatScoreBreakdown(breakdown: ScoreBreakdown): string[] {
  const lines: string[] = [];
  
  lines.push(`Base: ${breakdown.baseScore}`);
  lines.push(`Length Bonus (${breakdown.letterCount} letters): +${breakdown.lengthBonus}`);
  lines.push(`Subtotal: ${breakdown.subtotal}`);
  
  if (breakdown.modifier !== 'none') {
    switch (breakdown.modifier) {
      case 'double':
        lines.push(`DOUBLE IT! ×2 = ${breakdown.total}`);
        break;
      case 'triple':
        lines.push(`TRIPLE IT! ×3 = ${breakdown.total}`);
        break;
      case 'split':
        lines.push(`SPLIT IT! ÷${breakdown.playerCount * breakdown.modifierCount} = ${breakdown.perPlayer} each`);
        break;
    }
  } else {
    lines.push(`Total: ${breakdown.total}`);
  }
  
  return lines;
}

/**
 * Check if a set of cards can form a valid word structure
 * (ignoring dictionary validation)
 */
export function canFormWord(cards: Card[]): boolean {
  const wordCards = cards.filter(c => c.type !== 'gamechanger');
  if (wordCards.length === 0) return false;
  
  const letterCount = countLetters(wordCards);
  if (letterCount < MIN_WORD_LENGTH) return false;
  
  const hasRealLetter = wordCards.some(c => isLetterCard(c));
  if (!hasRealLetter) return false;
  
  return true;
}