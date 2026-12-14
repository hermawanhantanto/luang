import { create } from 'zustand';

/** Bottom sheets Home can open. */
export type HomeSheet = 'add-activity';

type HomeUiState = {
  hideBalance: boolean;
  activeSheet: HomeSheet | null;
  toggleBalance: () => void;
  openSheet: (sheet: HomeSheet) => void;
  closeSheet: () => void;
};

/** Home-only UI state: whether the balance is hidden and which bottom sheet is open. */
export const useHomeUiStore = create<HomeUiState>()((set) => ({
  hideBalance: false,
  activeSheet: null,
  toggleBalance: () => set((state) => ({ hideBalance: !state.hideBalance })),
  openSheet: (sheet) => set({ activeSheet: sheet }),
  closeSheet: () => set({ activeSheet: null }),
}));
