import { create } from 'zustand';

type HomeUiState = {
  hideBalance: boolean;
  toggleBalance: () => void;
};

/** Home-only UI state: whether the awake-hours balance is hidden. */
export const useHomeUiStore = create<HomeUiState>()((set) => ({
  hideBalance: false,
  toggleBalance: () => set((state) => ({ hideBalance: !state.hideBalance })),
}));
