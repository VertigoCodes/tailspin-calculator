import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useScoreCalculator } from './useScoreCalculator';
import type { Card } from '../types/cards';

// Mock card helpers
const createLetterCard = (letter: string, points: number, isDigraph = false): Card => ({
  id: `card-${letter}`,
  name: letter,
  type: isDigraph ? 'digraph' : 'letter',
  letter,
  frequency: 1,
  points,
  letterCount: isDigraph ? 2 : 1,
  isDigraph,
});

const createWildcardCard = (wildcardType: 'vowel' | 'consonant' | 'any'): Card => ({
  id: `wild-${wildcardType}`,
  name: wildcardType === 'vowel' ? 'USE A VOWEL' : wildcardType === 'consonant' ? 'USE A CONSONANT' : 'USE A LETTER',
  type: 'wildcard',
  wildcardType,
  frequency: 1,
  points: 1,
});

const createScoreChangerCard = (changerType: 'double' | 'triple' | 'split'): Card => ({
  id: `changer-${changerType}`,
  name: changerType === 'double' ? 'DOUBLE IT!' : changerType === 'triple' ? 'TRIPLE IT!' : 'SPLIT IT!',
  type: 'scorechanger',
  changerType,
  frequency: 1,
  points: 0,
});

describe('useScoreCalculator Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns null for empty cards', () => {
    const { result } = renderHook(() => useScoreCalculator([], null, 2, true));
    expect(result.current).toBeNull();
  });

  it('calculates live preview for simple word', () => {
    const cards = [
      createLetterCard('C', 5),
      createLetterCard('A', 2),
      createLetterCard('T', 3),
    ];
    const { result } = renderHook(() => useScoreCalculator(cards, null, 2, true));
    
    expect(result.current).not.toBeNull();
    expect(result.current!.baseScore).toBe(10);
    expect(result.current!.letterCount).toBe(3);
    expect(result.current!.lengthBonus).toBe(0);
    expect(result.current!.total).toBe(10);
  });

  it('includes length bonus for 5-letter words', () => {
    const cards = [
      createLetterCard('H', 7),
      createLetterCard('E', 2),
      createLetterCard('L', 3),
      createLetterCard('L', 3),
      createLetterCard('O', 2),
    ];
    const { result } = renderHook(() => useScoreCalculator(cards, null, 2, true));
    
    expect(result.current!.baseScore).toBe(17);
    expect(result.current!.lengthBonus).toBe(5);
    expect(result.current!.total).toBe(22);
  });

  it('counts digraphs as 2 letters', () => {
    const cards = [
      createLetterCard('CH', 10, true),
      createLetterCard('A', 2),
      createLetterCard('T', 3),
    ];
    const { result } = renderHook(() => useScoreCalculator(cards, null, 2, true));
    
    expect(result.current!.letterCount).toBe(4);
  });

  it('applies DOUBLE IT! modifier', () => {
    const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
    const doubleCard = createScoreChangerCard('double');
    const { result } = renderHook(() => useScoreCalculator(cards, doubleCard, 2, true));
    
    expect(result.current!.modifier).toBe('double');
    expect(result.current!.total).toBe(18);
  });

  it('applies TRIPLE IT! modifier', () => {
    const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
    const tripleCard = createScoreChangerCard('triple');
    const { result } = renderHook(() => useScoreCalculator(cards, tripleCard, 2, true));
    
    expect(result.current!.modifier).toBe('triple');
    expect(result.current!.total).toBe(27);
  });

  it('applies SPLIT IT! modifier with perPlayer', () => {
    const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
    const splitCard = createScoreChangerCard('split');
    const { result } = renderHook(() => useScoreCalculator(cards, splitCard, 4, true));
    
    expect(result.current!.modifier).toBe('split');
    expect(result.current!.perPlayer).toBe(2);
  });

  it('wildcards count as 1 point and 1 letter', () => {
    const cards = [
      createLetterCard('C', 5),
      createWildcardCard('vowel'),
      createLetterCard('T', 3),
    ];
    const { result } = renderHook(() => useScoreCalculator(cards, null, 2, true));
    
    expect(result.current!.baseScore).toBe(9);
    expect(result.current!.letterCount).toBe(3);
    expect(result.current!.total).toBe(9);
  });

  it('returns null when showLiveScore is false', () => {
    const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
    const { result } = renderHook(() => useScoreCalculator(cards, null, 2, false));
    expect(result.current).toBeNull();
  });

  it('memoizes result for same inputs', () => {
    const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
    const { result, rerender } = renderHook(
      ({ cards, changer, players, show }) => useScoreCalculator(cards, changer, players, show),
      { initialProps: { cards, changer: null, players: 2, show: true } }
    );
    
    const firstResult = result.current;
    rerender({ cards, changer: null, players: 2, show: true });
    expect(result.current).toBe(firstResult); // Same reference due to memoization
  });

  it('recalculates when cards change', () => {
    const { result, rerender } = renderHook(
      ({ cards }) => useScoreCalculator(cards, null, 2, true),
      { initialProps: { cards: [createLetterCard('A', 2)] } }
    );
    
    expect(result.current!.baseScore).toBe(2);
    
    rerender({ cards: [createLetterCard('A', 2), createLetterCard('B', 7)] });
    expect(result.current!.baseScore).toBe(9);
  });

  it('recalculates when score changer changes', () => {
    const cards = [createLetterCard('A', 2), createLetterCard('B', 7)];
    const { result, rerender } = renderHook(
      ({ changer }) => useScoreCalculator(cards, changer, 2, true),
      { initialProps: { changer: null } }
    );
    
    expect(result.current!.modifier).toBe('none');
    expect(result.current!.total).toBe(9);
    
    rerender({ changer: createScoreChangerCard('double') });
    expect(result.current!.modifier).toBe('double');
    expect(result.current!.total).toBe(18);
  });
});