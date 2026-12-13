import { create } from 'zustand';

const TOAST_DURATION_MS = 3200;

let dismissTimer: ReturnType<typeof setTimeout> | null = null;

type ToastStoreState = {
  message: string | null;
  showToast: (message: string) => void;
  hideToast: () => void;
};

/** Stores the active transient feedback toast and manages its auto-dismiss timer. */
export const useToastStore = create<ToastStoreState>()((set) => ({
  message: null,
  showToast: (message) => {
    if (dismissTimer) {
      clearTimeout(dismissTimer);
    }
    set({ message });
    dismissTimer = setTimeout(() => {
      dismissTimer = null;
      set({ message: null });
    }, TOAST_DURATION_MS);
  },
  hideToast: () => {
    if (dismissTimer) {
      clearTimeout(dismissTimer);
      dismissTimer = null;
    }
    set({ message: null });
  },
}));
