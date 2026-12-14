import { create } from 'zustand';

/** Bottom sheets Home can open: the add form, or the tick or actions sheet for one activity. */
export type HomeSheet =
  | { kind: 'add-activity' }
  | { kind: 'tick'; activityId: string }
  | { kind: 'actions'; activityId: string };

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
