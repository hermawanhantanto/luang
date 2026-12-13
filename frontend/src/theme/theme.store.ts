import { create } from 'zustand';
import type { ThemePreference } from './tokens';

type ThemeStoreState = {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

/** Stores the user's theme preference; defaults to following the OS theme. */
export const useThemeStore = create<ThemeStoreState>()((set) => ({
  preference: 'system',
  setPreference: (preference) => set({ preference }),
}));
