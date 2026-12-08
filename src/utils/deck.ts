/**
 * TailSpin Deck Utilities
 * Deck loading, shuffling, drawing, and management
 */

import type { Card, LetterCard, WildcardCard, ScoreChangerCard, GameChangerCard } from '../types';
import deckData from '../data/deck.json';

/**
 * Generate a unique card instance ID
 */
function generateCardId(baseId: string, index: number): string {
  return `${baseId}_${index}`;
}

/**
 * Create full deck with individual card instances
 */
export function createFullDeck(): Card[] {
  const deck: Card[] = [];

  // Letter and Digraph cards
  for (const cardDef of deckData.letterAndDigraphCards) {
    for (let i = 0; i < cardDef.frequency; i++) {
      deck.push({
        id: generateCardId(cardDef.id, i),
        name: cardDef.name,
        type: cardDef.type,
        frequency: cardDef.frequency,
        letter: cardDef.letter,
        points: cardDef.points,
        letterCount: cardDef.letterCount,
        isDigraph: cardDef.isDigraph,
      } as LetterCard);
    }
  }

  // Wildcard cards
  for (const cardDef of deckData.wildcardCards) {
    for (let i = 0; i < cardDef.frequency; i++) {
      deck.push({
        id: generateCardId(cardDef.id, i),
        name: cardDef.name,
        type: cardDef.type,
        frequency: cardDef.frequency,
        wildcardType: cardDef.wildcardType,
        points: cardDef.points,
        letterCount: cardDef.letterCount,
      } as WildcardCard);
    }
  }

  // Score Changer cards
  for (const cardDef of deckData.scoreChangerCards) {
    for (let i = 0; i < cardDef.frequency; i++) {
      deck.push({
        id: generateCardId(cardDef.id, i),
        name: cardDef.name,
        type: cardDef.type,
        frequency: cardDef.frequency,
        changerType: cardDef.changerType,
        points: cardDef.points,
        letterCount: cardDef.letterCount,
      } as ScoreChangerCard);
    }
  }

  // Game Changer cards
  for (const cardDef of deckData.gameChangerCards) {
    for (let i = 0; i < cardDef.frequency; i++) {
      deck.push({
        id: generateCardId(cardDef.id, i),
        name: cardDef.name,
        type: cardDef.type,
        frequency: cardDef.frequency,
        changerType: cardDef.changerType,
        points: cardDef.points,
        letterCount: cardDef.letterCount,
      } as GameChangerCard);
    }
  }

  return deck;
}

/**
 * Fisher-Yates shuffle algorithm
 */
export function shuffleDeck<T>(deck: T[]): T[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Draw cards from the top of the deck
 */
export function drawCards(deck: Card[], count: number): { drawn: Card[]; remaining: Card[] } {
  const actualCount = Math.min(count, deck.length);
  return {
    drawn: deck.slice(0, actualCount),
    remaining: deck.slice(actualCount),
  };
}

/**
 * Deal starting hands (11 cards per player)
 */
export function dealStartingHands(
  deck: Card[],
  playerCount: number
): { hands: Card[][]; remainingDeck: Card[] } {
  const totalCardsNeeded = playerCount * 11;
  if (deck.length < totalCardsNeeded) {
    throw new Error(`Not enough cards in deck. Need ${totalCardsNeeded}, have ${deck.length}`);
  }

  const hands: Card[][] = [];
  let remaining = [...deck];

  for (let p = 0; p < playerCount; p++) {
    const { drawn, remaining: newRemaining } = drawCards(remaining, 11);
    hands.push(drawn);
    remaining = newRemaining;
  }

  return { hands, remainingDeck: remaining };
}

/**
 * Initialize a new game deck (shuffled)
 */
export function initializeGameDeck(): Card[] {
  const fullDeck = createFullDeck();
  return shuffleDeck(fullDeck);
}

/**
 * Get deck composition summary
 */
export function getDeckComposition(): {
  total: number;
  byType: Record<string, number>;
  byName: Record<string, number>;
} {
  const deck = createFullDeck();
  const byType: Record<string, number> = {};
  const byName: Record<string, number> = {};

  for (const card of deck) {
    byType[card.type] = (byType[card.type] || 0) + 1;
    byName[card.name] = (byName[card.name] || 0) + 1;
  }

  return {
    total: deck.length,
    byType,
    byName,
  };
}

/**
 * Find card definition by name (for reference)
 */
export function getCardDefinition(name: string) {
  const allDefs = [
    ...deckData.letterAndDigraphCards,
    ...deckData.wildcardCards,
    ...deckData.scoreChangerCards,
    ...deckData.gameChangerCards,
  ];
  return allDefs.find(d => d.name === name);
}

/**
 * Get all unique card definitions (for UI reference)
 */
export function getAllCardDefinitions() {
  return [
    ...deckData.letterAndDigraphCards,
    ...deckData.wildcardCards,
    ...deckData.scoreChangerCards,
    ...deckData.gameChangerCards,
  ];
}

/**
 * Card counts for quick reference
 */
export const DECK_COUNTS = {
  total: 110,
  letterAndDigraph: 92,
  wildcard: 10,
  scoreChanger: 7,
  gameChanger: 8,
  startingHandSize: 11,
} as const;