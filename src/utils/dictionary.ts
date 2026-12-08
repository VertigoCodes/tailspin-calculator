/**
 * TailSpin Dictionary / Word Validation
 * Local ENABLE word list + Merriam-Webster API fallback
 * With caching and disallowed category filtering
 */

import type { ValidationResult, ValidationFailureReason } from '../types/scoring';

// ============================================================================
// Local Word List (ENABLE - Enhanced North American Benchmark Lexicon)
// In production, this would be a large imported word list
// For now, we'll use a smaller sample and fetch from a CDN
// ============================================================================

let localDictionary: Set<string> | null = null;
let dictionaryLoadPromise: Promise<Set<string>> | null = null;
const MW_CACHE_KEY = 'tailspin_mw_cache';
const MW_CACHE_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days

/**
 * Load local dictionary (ENABLE word list)
 * In production, this would load from a bundled file or CDN
 */
export async function loadLocalDictionary(): Promise<Set<string>> {
  if (localDictionary) return localDictionary;
  if (dictionaryLoadPromise) return dictionaryLoadPromise;

  dictionaryLoadPromise = (async () => {
    try {
      // Try to load from public folder first (bundled with app)
      const response = await fetch('/wordlist.txt');
      if (response.ok) {
        const text = await response.text();
        const words = new Set(
          text
            .split('\n')
            .map(w => w.trim().toLowerCase())
            .filter(w => w.length >= 2 && w.length <= 15 && /^[a-z]+$/.test(w))
        );
        localDictionary = words;
        console.log(`Loaded ${words.size} words from local dictionary`);
        return words;
      }
    } catch (e) {
      console.warn('Could not load local wordlist, using fallback');
    }

    // Fallback: minimal common words for development
    // In production, this would be replaced with full ENABLE list
    const fallbackWords = new Set([
      // Common 2-4 letter words
      'a', 'i', 'an', 'as', 'at', 'be', 'by', 'do', 'go', 'he', 'if', 'in', 'is', 'it', 'me', 'my', 'no', 'of', 'on', 'or', 'so', 'to', 'up', 'us', 'we',
      'and', 'are', 'but', 'can', 'for', 'get', 'has', 'her', 'his', 'how', 'its', 'not', 'one', 'our', 'out', 'she', 'the', 'two', 'was', 'who', 'you',
      'able', 'also', 'area', 'away', 'back', 'best', 'body', 'call', 'came', 'come', 'could', 'day', 'did', 'each', 'find', 'first', 'from', 'give', 'good', 'have', 'her', 'him', 'his', 'how', 'into', 'just', 'know', 'like', 'look', 'made', 'make', 'many', 'more', 'most', 'much', 'must', 'name', 'new', 'now', 'only', 'other', 'over', 'people', 'said', 'same', 'see', 'should', 'some', 'take', 'than', 'that', 'them', 'then', 'there', 'these', 'they', 'think', 'this', 'time', 'two', 'use', 'want', 'way', 'well', 'went', 'were', 'what', 'when', 'which', 'who', 'will', 'with', 'would', 'year', 'your',
      // Common 5+ letter words
      'about', 'after', 'again', 'below', 'between', 'during', 'every', 'found', 'great', 'house', 'large', 'learn', 'never', 'other', 'place', 'point', 'right', 'small', 'sound', 'spell', 'still', 'study', 'their', 'there', 'these', 'thing', 'think', 'three', 'through', 'under', 'water', 'where', 'which', 'world', 'write', 'years',
      'because', 'before', 'business', 'children', 'company', 'country', 'different', 'education', 'example', 'family', 'government', 'group', 'hand', 'high', 'home', 'important', 'information', 'issue', 'kind', 'large', 'last', 'life', 'line', 'little', 'local', 'long', 'look', 'made', 'may', 'mean', 'men', 'might', 'money', 'month', 'more', 'most', 'mother', 'move', 'much', 'must', 'name', 'nation', 'need', 'new', 'next', 'night', 'not', 'now', 'number', 'off', 'old', 'on', 'once', 'one', 'only', 'or', 'order', 'other', 'our', 'out', 'over', 'own', 'part', 'people', 'place', 'point', 'power', 'problem', 'program', 'public', 'question', 'right', 'room', 'same', 'say', 'school', 'see', 'seem', 'should', 'show', 'side', 'small', 'so', 'some', 'sound', 'state', 'still', 'such', 'system', 'take', 'tell', 'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they', 'thing', 'think', 'this', 'those', 'time', 'to', 'two', 'up', 'use', 'very', 'way', 'week', 'well', 'went', 'were', 'what', 'when', 'which', 'while', 'who', 'will', 'with', 'work', 'world', 'would', 'write', 'year', 'you', 'your'
    ].map(w => w.toLowerCase()));

    localDictionary = fallbackWords;
    console.warn(`Using fallback dictionary with ${fallbackWords.size} words`);
    return fallbackWords;
  })();

  return dictionaryLoadPromise;
}

/**
 * Check if word exists in local dictionary
 */
export function checkLocalDictionary(word: string): boolean {
  if (!localDictionary) return false;
  return localDictionary.has(word.toLowerCase());
}

/**
 * Disallowed category detection
 * Checks for proper nouns, abbreviations, etc.
 */
export function checkDisallowedCategories(word: string): ValidationFailureReason | null {
  const upper = word.toUpperCase();

  // Abbreviations / Acronyms (all caps, 2+ letters, no vowels or all consonants)
  if (word === upper && word.length >= 2) {
    const hasVowel = /[AEIOU]/.test(word);
    if (!hasVowel || word.length <= 4) {
      return 'abbreviation';
    }
  }

  // Hyphenated / compound words
  if (word.includes('-') || word.includes(' ')) {
    return 'hyphenated';
  }

  // Numbers or special characters
  if (!/^[a-z]+$/i.test(word)) {
    return 'invalid_characters';
  }

  // Too short
  if (word.length < 2) {
    return 'too_short';
  }

  // TODO: In production, integrate with a proper classifier for:
  // - Slang/colloquialisms
  // - Foreign words
  // - Archaic/obsolete
  // - Offensive/profane
  // For now, we rely on the dictionary not containing these

  return null;
}

/**
 * Get Merriam-Webster API key from environment
 */
function getMWApiKey(): string | undefined {
  return import.meta.env.VITE_MW_API_KEY;
}

/**
 * Fetch word definition from Merriam-Webster API
 */
export async function fetchMWDefinition(word: string): Promise<{ valid: boolean; definitions?: string[] }> {
  const apiKey = getMWApiKey();
  if (!apiKey) {
    return { valid: false };
  }

  try {
    const url = `https://www.dictionaryapi.com/api/v3/references/collegiate/json/${encodeURIComponent(word)}?key=${apiKey}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      return { valid: false };
    }

    const data = await response.json();
    
    // MW API returns array of entries or suggestions
    if (Array.isArray(data) && data.length > 0) {
      const firstEntry = data[0];
      if (firstEntry && typeof firstEntry === 'object' && firstEntry.shortdef) {
        return {
          valid: true,
          definitions: firstEntry.shortdef.slice(0, 3),
        };
      }
      // If first entry is a string, it's a suggestion list
      if (typeof firstEntry === 'string') {
        return { valid: false };
      }
    }
    
    return { valid: false };
  } catch (error) {
    console.warn('MW API error:', error);
    return { valid: false };
  }
}

/**
 * Get cached MW result
 */
function getCachedMWResult(word: string): ValidationResult | null {
  try {
    const cache = JSON.parse(localStorage.getItem(MW_CACHE_KEY) || '{}');
    const entry = cache[word.toLowerCase()];
    if (entry && Date.now() - entry.timestamp < MW_CACHE_DURATION) {
      return entry.result;
    }
  } catch {}
  return null;
}

/**
 * Cache MW result
 */
function cacheMWResult(word: string, result: ValidationResult): void {
  try {
    const cache = JSON.parse(localStorage.getItem(MW_CACHE_KEY) || '{}');
    cache[word.toLowerCase()] = { result, timestamp: Date.now() };
    localStorage.setItem(MW_CACHE_KEY, JSON.stringify(cache));
  } catch {}
}

/**
 * Main word validation function
 * Checks local dictionary first, then MW API fallback
 */
export async function validateWord(word: string): Promise<ValidationResult> {
  const normalized = word.toLowerCase().trim();
  
  if (!normalized) {
    return { valid: false, source: 'local', reason: 'too_short' };
  }

  // 1. Check local dictionary
  await loadLocalDictionary();
  if (checkLocalDictionary(normalized)) {
    const disallowed = checkDisallowedCategories(word);
    if (disallowed) {
      return { valid: false, source: 'local', reason: disallowed };
    }
    return { valid: true, source: 'local' };
  }

  // 2. Check cache
  const cached = getCachedMWResult(normalized);
  if (cached) {
    return cached;
  }

  // 3. Query MW API
  const mwResult = await fetchMWDefinition(normalized);
  let result: ValidationResult;
  
  if (mwResult.valid) {
    // Additional category checks on the word itself
    const disallowed = checkDisallowedCategories(word);
    result = disallowed 
      ? { valid: false, source: 'merriam-webster', reason: disallowed }
      : { valid: true, source: 'merriam-webster', definition: mwResult.definitions };
  } else {
    result = { valid: false, source: 'merriam-webster', reason: 'not_found' };
  }

  // 4. Cache result
  cacheMWResult(normalized, result);
  
  return result;
}

/**
 * Batch validate multiple words (for challenge feature)
 */
export async function validateWords(words: string[]): Promise<Map<string, ValidationResult>> {
  const results = new Map<string, ValidationResult>();
  await Promise.all(
    words.map(async word => {
      const result = await validateWord(word);
      results.set(word, result);
    })
  );
  return results;
}

/**
 * Clear MW cache (for testing or storage management)
 */
export function clearMWCache(): void {
  localStorage.removeItem(MW_CACHE_KEY);
}

/**
 * Get cache stats
 */
export function getMWCacheStats(): { size: number; oldestEntry: number | null } {
  try {
    const cache = JSON.parse(localStorage.getItem(MW_CACHE_KEY) || '{}');
    const entries = Object.values(cache) as Array<{ timestamp: number }>;
    return {
      size: entries.length,
      oldestEntry: entries.length > 0 ? Math.min(...entries.map(e => e.timestamp)) : null,
    };
  } catch {
    return { size: 0, oldestEntry: null };
  }
}