/**
 * TailSpin Settings Store
 * User preferences and app settings
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface SettingsState {
  // Display
  reducedMotion: boolean;
  highContrast: boolean;
  showCardPoints: boolean;
  showLiveScore: boolean;
  
  // Game
  autoValidate: boolean;
  confirmWordSubmit: boolean;
  
  // Audio (future)
  soundEnabled: boolean;
  soundVolume: number;
  
  // Dictionary
  useMWFallback: boolean;
  
  // Actions
  setReducedMotion: (value: boolean) => void;
  setHighContrast: (value: boolean) => void;
  setShowCardPoints: (value: boolean) => void;
  setShowLiveScore: (value: boolean) => void;
  setAutoValidate: (value: boolean) => void;
  setConfirmWordSubmit: (value: boolean) => void;
  setSoundEnabled: (value: boolean) => void;
  setSoundVolume: (value: number) => void;
  setUseMWFallback: (value: boolean) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: Omit<SettingsState, 'setReducedMotion' | 'setHighContrast' | 'setShowCardPoints' | 'setShowLiveScore' | 'setAutoValidate' | 'setConfirmWordSubmit' | 'setSoundEnabled' | 'setSoundVolume' | 'setUseMWFallback' | 'resetSettings'> = {
  reducedMotion: false,
  highContrast: false,
  showCardPoints: true,
  showLiveScore: true,
  autoValidate: true,
  confirmWordSubmit: false,
  soundEnabled: true,
  soundVolume: 0.5,
  useMWFallback: true,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setReducedMotion: (value) => set({ reducedMotion: value }),
      setHighContrast: (value) => set({ highContrast: value }),
      setShowCardPoints: (value) => set({ showCardPoints: value }),
      setShowLiveScore: (value) => set({ showLiveScore: value }),
      setAutoValidate: (value) => set({ autoValidate: value }),
      setConfirmWordSubmit: (value) => set({ confirmWordSubmit: value }),
      setSoundEnabled: (value) => set({ soundEnabled: value }),
      setSoundVolume: (value) => set({ soundVolume: Math.max(0, Math.min(1, value)) }),
      setUseMWFallback: (value) => set({ useMWFallback: value }),
      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'tailspin-settings',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

/**
 * Selector hooks
 */
export const useReducedMotion = () => useSettingsStore(state => state.reducedMotion);
export const useHighContrast = () => useSettingsStore(state => state.highContrast);
export const useShowCardPoints = () => useSettingsStore(state => state.showCardPoints);
export const useShowLiveScore = () => useSettingsStore(state => state.showLiveScore);
export const useAutoValidate = () => useSettingsStore(state => state.autoValidate);
export const useConfirmWordSubmit = () => useSettingsStore(state => state.confirmWordSubmit);
export const useSoundEnabled = () => useSettingsStore(state => state.soundEnabled);
export const useSoundVolume = () => useSettingsStore(state => state.soundVolume);
export const useUseMWFallback = () => useSettingsStore(state => state.useMWFallback);