/**
 * TailSpin Dictionary Hook
 * Word validation with local dictionary + MW API fallback
 */

import { useState, useCallback, useEffect } from 'react';
import { 
  validateWord, 
  loadLocalDictionary, 
  checkLocalDictionary,
  clearMWCache,
  getMWCacheStats,
} from '../utils/dictionary';
import type { ValidationResult } from '../types/scoring';

interface UseDictionaryReturn {
  // State
  isLoading: boolean;
  dictionarySize: number;
  cacheStats: { size: number; oldestEntry: number | null };
  
  // Actions
  validate: (word: string) => Promise<ValidationResult>;
  validateBatch: (words: string[]) => Promise<Map<string, ValidationResult>>;
  checkLocal: (word: string) => boolean;
  clearCache: () => void;
  refreshCacheStats: () => void;
}

export function useDictionary(): UseDictionaryReturn {
  const [isLoading, setIsLoading] = useState(true);
  const [dictionarySize, setDictionarySize] = useState(0);
  const [cacheStats, setCacheStats] = useState({ size: 0, oldestEntry: null as number | null });

  // Load dictionary on mount
  useEffect(() => {
    let mounted = true;
    
    loadLocalDictionary().then(dict => {
      if (mounted) {
        setDictionarySize(dict.size);
        setIsLoading(false);
      }
    }).catch(() => {
      if (mounted) {
        setIsLoading(false);
      }
    });
    
    refreshCacheStats();
    
    return () => { mounted = false; };
  }, []);

  const validate = useCallback(async (word: string): Promise<ValidationResult> => {
    return validateWord(word);
  }, []);

  const validateBatch = useCallback(async (words: string[]): Promise<Map<string, ValidationResult>> => {
    const results = new Map<string, ValidationResult>();
    await Promise.all(
      words.map(async word => {
        const result = await validateWord(word);
        results.set(word, result);
      })
    );
    return results;
  }, []);

  const checkLocal = useCallback((word: string): boolean => {
    return checkLocalDictionary(word);
  }, []);

  const clearCache = useCallback(() => {
    clearMWCache();
    refreshCacheStats();
  }, []);

  const refreshCacheStats = useCallback(() => {
    setCacheStats(getMWCacheStats());
  }, []);

  return {
    isLoading,
    dictionarySize,
    cacheStats,
    validate,
    validateBatch,
    checkLocal,
    clearCache,
    refreshCacheStats,
  };
}