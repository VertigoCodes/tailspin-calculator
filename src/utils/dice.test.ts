import { describe, it, expect } from 'vitest';
import { rollD6, rollD6Multiple, rollD6Seeded } from './dice';

describe('Dice Utilities', () => {
  describe('rollD6', () => {
    it('returns value between 1 and 6', () => {
      for (let i = 0; i < 100; i++) {
        const result = rollD6();
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(6);
        expect(Number.isInteger(result)).toBe(true);
      }
    });

    it('distributes roughly evenly (statistical)', () => {
      const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
      const rolls = 6000;
      
      for (let i = 0; i < rolls; i++) {
        counts[rollD6() as keyof typeof counts]++;
      }
      
      // Each face should appear roughly 1000 times (±300)
      Object.values(counts).forEach(count => {
        expect(count).toBeGreaterThan(700);
        expect(count).toBeLessThan(1300);
      });
    });
  });

  describe('rollD6Multiple', () => {
    it('returns correct number of rolls', () => {
      expect(rollD6Multiple(1)).toHaveLength(1);
      expect(rollD6Multiple(3)).toHaveLength(3);
      expect(rollD6Multiple(6)).toHaveLength(6);
    });

    it('each roll is between 1 and 6', () => {
      const rolls = rollD6Multiple(10);
      rolls.forEach(r => {
        expect(r).toBeGreaterThanOrEqual(1);
        expect(r).toBeLessThanOrEqual(6);
      });
    });

    it('returns empty array for 0', () => {
      expect(rollD6Multiple(0)).toEqual([]);
    });

    it('throws for negative count', () => {
      expect(() => rollD6Multiple(-1)).toThrow();
    });
  });

  describe('rollD6Seeded (deterministic)', () => {
    it('produces same sequence for same seed', () => {
      const seed = 12345;
      const rolls1 = Array.from({ length: 10 }, () => rollD6Seeded(seed));
      const rolls2 = Array.from({ length: 10 }, () => rollD6Seeded(seed));
      expect(rolls1).toEqual(rolls2);
    });

    it('produces different sequences for different seeds', () => {
      const rolls1 = Array.from({ length: 10 }, () => rollD6Seeded(111));
      const rolls2 = Array.from({ length: 10 }, () => rollD6Seeded(222));
      expect(rolls1).not.toEqual(rolls2);
    });

    it('values are between 1 and 6', () => {
      const rolls = Array.from({ length: 100 }, () => rollD6Seeded(42));
      rolls.forEach(r => {
        expect(r).toBeGreaterThanOrEqual(1);
        expect(r).toBeLessThanOrEqual(6);
      });
    });

    it('can be used for deterministic game replay', () => {
      // Simulate a game turn with seeded rolls
      const seed = 99999;
      const roll1 = rollD6Seeded(seed); // Player 1 roll
      const roll2 = rollD6Seeded(seed + 1); // Player 2 roll
      
      // Same seed should reproduce exact same game
      const replay1 = rollD6Seeded(seed);
      const replay2 = rollD6Seeded(seed + 1);
      
      expect(roll1).toBe(replay1);
      expect(roll2).toBe(replay2);
    });
  });
});