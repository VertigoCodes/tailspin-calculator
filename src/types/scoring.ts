/**
 * TailSpin Scoring Type Definitions
 * Score breakdown, validation results, and calculation types
 */

import type { Card, ScoreChangerCard } from './cards';

export interface ScoreBreakdown {
  baseScore: number;
  letterCount: number;
  lengthBonus: number;
  subtotal: number;
  modifier: 'none' | 'double' | 'triple' | 'split';
  modifierCount: number;
  playerCount: number;
  total: number;
  perPlayer?: number; // For SPLIT IT! - score per player
  splitDetails?: {
    word1: ScoreBreakdown;
    word2: ScoreBreakdown;
  };
  cards?: import('./cards').Card[]; // Cards used for this score
}

export interface ValidationResult {
  valid: boolean;
  source: 'local' | 'merriam-webster' | 'cache';
  reason?: ValidationFailureReason;
  definition?: string[];
}

export type ValidationFailureReason = 
  | 'not_found'
  | 'proper_noun'
  | 'abbreviation'
  | 'slang'
  | 'foreign'
  | 'hyphenated'
  | 'archaic'
  | 'offensive'
  | 'too_short'
  | 'invalid_characters';

export interface WordValidationRequest {
  word: string;
  useCache?: boolean;
}

export interface WordValidationResponse {
  word: string;
  result: ValidationResult;
  timestamp: number;
}

/**
 * Scoring configuration constants
 */
export const LENGTH_BONUS_TABLE: Record<number, number> = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
  5: 5,
  6: 8,
  7: 10,
  8: 12,
  9: 12,
  10: 12,
  11: 12,
  12: 12,
  13: 12,
  14: 12,
  15: 12,
} as const;

export const MIN_WORD_LENGTH = 2;
export const MAX_WORD_LENGTH = 15;

export function getLengthBonus(letterCount: number): number {
  if (letterCount >= 8) return 12;
  if (letterCount >= 7) return 10;
  if (letterCount >= 6) return 8;
  if (letterCount >= 5) return 5;
  return 0;
}

export function calculateSplitScore(
  subtotal: number,
  playerCount: number,
  splitCount: number
): number {
  const divisor = playerCount * splitCount;
  return Math.round(subtotal / divisor);
}

export interface CalculateScoreParams {
  cards: Card[];
  scoreChanger: ScoreChangerCard | null;
  word: string;
  playerCount: number;
}

export interface ScoreCalculationResult {
  breakdown: ScoreBreakdown;
  isValid: boolean;
  validationMessage?: string;
}