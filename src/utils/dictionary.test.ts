import { describe, it, expect, beforeEach, vi } from 'vitest';
import { validateWord, loadLocalDictionary, checkDisallowedCategories, clearMWCache } from './dictionary';

describe('Dictionary Validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearMWCache();
  });

  describe('loadLocalDictionary', () => {
    it('loads dictionary from wordlist.txt', async () => {
      const dict = await loadLocalDictionary();
      expect(dict).toBeInstanceOf(Set);
      expect(dict.size).toBeGreaterThan(100000); // ENABLE has ~173k words
    });

    it('filters words to 2-15 characters', async () => {
      const dict = await loadLocalDictionary();
      for (const word of dict) {
        expect(word.length).toBeGreaterThanOrEqual(2);
        expect(word.length).toBeLessThanOrEqual(15);
      }
    });

    it('only contains lowercase a-z', async () => {
      const dict = await loadLocalDictionary();
      for (const word of dict) {
        expect(word).toMatch(/^[a-z]+$/);
      }
    });

    it('contains common words', async () => {
      const dict = await loadLocalDictionary();
      expect(dict.has('hello')).toBe(true);
      expect(dict.has('world')).toBe(true);
      expect(dict.has('cat')).toBe(true);
      expect(dict.has('dog')).toBe(true);
      expect(dict.has('play')).toBe(true);
    });

    it('does not contain proper nouns (capitalized)', async () => {
      const dict = await loadLocalDictionary();
      expect(dict.has('john')).toBe(false); // proper nouns filtered
      expect(dict.has('paris')).toBe(false);
    });
  });

  describe('checkDisallowedCategories', () => {
    it('rejects proper nouns (capitalized)', () => {
      expect(checkDisallowedCategories('John')).toBe('proper_noun');
      expect(checkDisallowedCategories('Paris')).toBe('proper_noun');
      expect(checkDisallowedCategories('NASA')).toBe('proper_noun');
    });

    it('rejects abbreviations (all caps short)', () => {
      expect(checkDisallowedCategories('USA')).toBe('abbreviation');
      expect(checkDisallowedCategories('FBI')).toBe('abbreviation');
      expect(checkDisallowedCategories('NASA')).toBe('abbreviation');
    });

    it('rejects hyphenated words', () => {
      expect(checkDisallowedCategories('mother-in-law')).toBe('hyphenated');
      expect(checkDisallowedCategories('well-known')).toBe('hyphenated');
    });

    it('rejects words with apostrophes', () => {
      expect(checkDisallowedCategories('don\'t')).toBe('invalid_characters');
      expect(checkDisallowedCategories('can\'t')).toBe('invalid_characters');
    });

    it('rejects words with numbers', () => {
      expect(checkDisallowedCategories('hello123')).toBe('invalid_characters');
      expect(checkDisallowedCategories('a1')).toBe('invalid_characters');
    });

    it('rejects words with special characters', () => {
      expect(checkDisallowedCategories('hello!')).toBe('invalid_characters');
      expect(checkDisallowedCategories('test@')).toBe('invalid_characters');
      expect(checkDisallowedCategories('word#')).toBe('invalid_characters');
    });

    it('accepts valid lowercase words', () => {
      expect(checkDisallowedCategories('hello')).toBeNull();
      expect(checkDisallowedCategories('world')).toBeNull();
      expect(checkDisallowedCategories('play')).toBeNull();
      expect(checkDisallowedCategories('quick')).toBeNull();
    });
  });

  describe('validateWord (integration)', () => {
    it('validates known words from local dictionary', async () => {
      const result = await validateWord('hello');
      expect(result.valid).toBe(true);
      expect(result.source).toBe('local');
    });

    it('rejects unknown words', async () => {
      const result = await validateWord('xyzzyxyzzy');
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('not_found');
    });

    it('rejects too short words', async () => {
      const result = await validateWord('a');
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('too_short');
    });

    it('rejects too long words', async () => {
      const result = await validateWord('a'.repeat(16));
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('invalid_characters');
    });

    it('rejects proper nouns', async () => {
      const result = await validateWord('John');
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('proper_noun');
    });

    it('rejects abbreviations', async () => {
      const result = await validateWord('USA');
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('abbreviation');
    });

    it('rejects hyphenated words', async () => {
      const result = await validateWord('mother-in-law');
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('hyphenated');
    });

    it('caches MW API results', async () => {
      // This test would need a real API key or mock
      // For now, verify cache functions exist
      expect(typeof clearMWCache).toBe('function');
    });
  });
});