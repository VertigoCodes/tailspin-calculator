import { describe, it, expect, beforeEach } from 'vitest';
import { createFullDeck, shuffleDeck, dealStartingHands, getDeckComposition } from './deck';
import type { Card } from '../types/cards';

describe('Deck Utilities', () => {
  describe('createFullDeck', () => {
    it('creates exactly 110 cards', () => {
      const deck = createFullDeck();
      expect(deck).toHaveLength(110);
    });

    it('has correct composition per SPEC', () => {
      const deck = createFullDeck();
      const composition = getDeckComposition(deck);
      
      // Total cards
      expect(composition.totalCards).toBe(110);
      
      // Letter & Digraph cards (92)
      expect(composition.letterAndDigraphCount).toBe(92);
      
      // Wildcards (10)
      expect(composition.wildcardCount).toBe(10);
      
      // Score Changers (7)
      expect(composition.scoreChangerCount).toBe(7);
      
      // Game Changers (8)
      expect(composition.gameChangerCount).toBe(8);
    });

    it('has correct digraph cards', () => {
      const deck = createFullDeck();
      const digraphs = deck.filter(c => c.type === 'digraph');
      expect(digraphs).toHaveLength(9); // CH, EE, ER, IN, OO, QU, SH, ST, TH
      
      const digraphNames = digraphs.map(d => d.name).sort();
      expect(digraphNames).toEqual(['CH', 'EE', 'ER', 'IN', 'OO', 'QU', 'SH', 'ST', 'TH']);
    });

    it('has correct wildcard distribution', () => {
      const deck = createFullDeck();
      const wildcards = deck.filter(c => c.type === 'wildcard');
      expect(wildcards).toHaveLength(10);
      
      const vowelWilds = wildcards.filter(w => w.wildcardType === 'vowel');
      const consonantWilds = wildcards.filter(w => w.wildcardType === 'consonant');
      const anyWilds = wildcards.filter(w => w.wildcardType === 'any');
      
      expect(vowelWilds).toHaveLength(3);
      expect(consonantWilds).toHaveLength(3);
      expect(anyWilds).toHaveLength(4);
    });

    it('has correct score changer distribution', () => {
      const deck = createFullDeck();
      const changers = deck.filter(c => c.type === 'scorechanger');
      expect(changers).toHaveLength(7);
      
      const doubles = changers.filter(c => c.changerType === 'double');
      const triples = changers.filter(c => c.changerType === 'triple');
      const splits = changers.filter(c => c.changerType === 'split');
      
      expect(doubles).toHaveLength(2);
      expect(triples).toHaveLength(2);
      expect(splits).toHaveLength(3);
    });

    it('has correct game changer distribution', () => {
      const deck = createFullDeck();
      const changers = deck.filter(c => c.type === 'gamechanger');
      expect(changers).toHaveLength(8);
      
      const switchCards = changers.filter(c => c.changerType === 'switch');
      const ditchCards = changers.filter(c => c.changerType === 'ditch');
      const noWayCards = changers.filter(c => c.changerType === 'noway');
      
      expect(switchCards).toHaveLength(2);
      expect(ditchCards).toHaveLength(2);
      expect(noWayCards).toHaveLength(4);
    });

    it('each card has unique id', () => {
      const deck = createFullDeck();
      const ids = new Set(deck.map(c => c.id));
      expect(ids.size).toBe(110);
    });

    it('all cards have valid point values', () => {
      const deck = createFullDeck();
      for (const card of deck) {
        expect(card.points).toBeGreaterThanOrEqual(0);
        expect(card.points).toBeLessThanOrEqual(12);
      }
    });
  });

  describe('shuffleDeck', () => {
    it('returns same number of cards', () => {
      const deck = createFullDeck();
      const shuffled = shuffleDeck(deck);
      expect(shuffled).toHaveLength(110);
    });

    it('returns all original cards', () => {
      const deck = createFullDeck();
      const shuffled = shuffleDeck(deck);
      const originalIds = new Set(deck.map(c => c.id));
      const shuffledIds = new Set(shuffled.map(c => c.id));
      expect(shuffledIds).toEqual(originalIds);
    });

    it('produces different order (probabilistic)', () => {
      const deck = createFullDeck();
      const shuffled1 = shuffleDeck([...deck]);
      const shuffled2 = shuffleDeck([...deck]);
      
      // Very unlikely to be identical
      const sameOrder = shuffled1.every((c, i) => c.id === shuffled2[i].id);
      expect(sameOrder).toBe(false);
    });

    it('does not mutate original deck', () => {
      const deck = createFullDeck();
      const originalOrder = [...deck.map(c => c.id)];
      shuffleDeck(deck);
      expect(deck.map(c => c.id)).toEqual(originalOrder);
    });
  });

  describe('dealStartingHands', () => {
    it('deals 11 cards per player', () => {
      const deck = createFullDeck();
      const { hands, remainingDeck } = dealStartingHands(deck, 4);
      
      expect(hands).toHaveLength(4);
      hands.forEach(hand => expect(hand).toHaveLength(11));
    });

    it('handles 2 players', () => {
      const deck = createFullDeck();
      const { hands, remainingDeck } = dealStartingHands(deck, 2);
      
      expect(hands).toHaveLength(2);
      hands.forEach(hand => expect(hand).toHaveLength(11));
      expect(remainingDeck).toHaveLength(110 - 22);
    });

    it('handles 6 players', () => {
      const deck = createFullDeck();
      const { hands, remainingDeck } = dealStartingHands(deck, 6);
      
      expect(hands).toHaveLength(6);
      hands.forEach(hand => expect(hand).toHaveLength(11));
      expect(remainingDeck).toHaveLength(110 - 66);
    });

    it('handles 7+ players (max)', () => {
      const deck = createFullDeck();
      const { hands, remainingDeck } = dealStartingHands(deck, 7);
      
      expect(hands).toHaveLength(7);
      hands.forEach(hand => expect(hand).toHaveLength(11));
      expect(remainingDeck).toHaveLength(110 - 77);
    });

    it('remaining deck has correct count', () => {
      const deck = createFullDeck();
      const { hands, remainingDeck } = dealStartingHands(deck, 4);
      expect(remainingDeck).toHaveLength(110 - 44);
    });

    it('no duplicate cards between hands and remaining', () => {
      const deck = createFullDeck();
      const { hands, remainingDeck } = dealStartingHands(deck, 4);
      
      const allDealtIds = new Set(hands.flat().map(c => c.id));
      const remainingIds = new Set(remainingDeck.map(c => c.id));
      
      // No overlap
      for (const id of allDealtIds) {
        expect(remainingIds.has(id)).toBe(false);
      }
      
      // Total unique cards = 110
      expect(allDealtIds.size + remainingIds.size).toBe(110);
    });

    it('throws for invalid player count', () => {
      const deck = createFullDeck();
      expect(() => dealStartingHands(deck, 1)).toThrow();
      expect(() => dealStartingHands(deck, 0)).toThrow();
      expect(() => dealStartingHands(deck, 11)).toThrow(); // Not enough cards
    });
  });

  describe('getDeckComposition', () => {
    it('returns correct counts for full deck', () => {
      const deck = createFullDeck();
      const comp = getDeckComposition(deck);
      
      expect(comp.totalCards).toBe(110);
      expect(comp.letterAndDigraphCount).toBe(92);
      expect(comp.wildcardCount).toBe(10);
      expect(comp.scoreChangerCount).toBe(7);
      expect(comp.gameChangerCount).toBe(8);
    });

    it('works for partial deck', () => {
      const deck = createFullDeck();
      const partial = deck.slice(0, 50);
      const comp = getDeckComposition(partial);
      
      expect(comp.totalCards).toBe(50);
      expect(comp.letterAndDigraphCount + comp.wildcardCount + comp.scoreChangerCount + comp.gameChangerCount).toBe(50);
    });
  });
});