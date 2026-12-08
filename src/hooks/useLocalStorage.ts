/**
 * TailSpin LocalStorage Hook
 * Type-safe localStorage with JSON serialization
 */

import { useState, useEffect, useCallback } from 'react';

type SetValue<T> = T | ((prev: T) => T);

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: SetValue<T>) => void] {
  // Get initial value from localStorage or use default
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Update localStorage when value changes
  const setValue = useCallback((value: SetValue<T>) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  // Listen for changes in other tabs/windows
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(JSON.parse(e.newValue));
        } catch (error) {
          console.warn(`Error parsing localStorage change for "${key}":`, error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]);

  return [storedValue, setValue];
}

/**
 * Hook for storing game history
 */
export function useGameHistory() {
  const [history, setHistory] = useLocalStorage<Array<{
    id: string;
    date: string;
    players: Array<{ name: string; score: number }>;
    winner: string;
    totalWords: number;
    duration: number;
  }>>('tailspin-history', []);

  const addGame = useCallback((game: typeof history[0]) => {
    setHistory(prev => [game, ...prev].slice(0, 50)); // Keep last 50 games
  }, [setHistory]);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  return { history, addGame, clearHistory };
}

/**
 * Hook for storing user preferences
 */
export function useUserPreferences() {
  const [prefs, setPrefs] = useLocalStorage<{
    playerNames: string[];
    lastPlayerCount: number;
    theme: 'light' | 'dark' | 'system';
  }>('tailspin-prefs', {
    playerNames: [],
    lastPlayerCount: 2,
    theme: 'system',
  });

  const updatePrefs = useCallback((updates: Partial<typeof prefs>) => {
    setPrefs(prev => ({ ...prev, ...updates }));
  }, [setPrefs]);

  return { prefs, updatePrefs };
}