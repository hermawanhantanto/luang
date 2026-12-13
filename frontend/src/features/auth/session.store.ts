import { create } from 'zustand';
import type { AuthUser } from './types';

/** High-level session lifecycle used by Expo Router Stack.Protected guards. */
export type SessionStatus = 'loading' | 'unauthenticated' | 'ready';

type SessionStoreState = {
  status: SessionStatus;
  user: AuthUser | null;
  setAuthenticated: (user: AuthUser) => void;
  setUnauthenticated: () => void;
  reset: () => void;
};

/** Stores the active authentication state driving root route protection. */
export const useSessionStore = create<SessionStoreState>()((set) => ({
  status: 'loading',
  user: null,
  setAuthenticated: (user) => set({ status: 'ready', user }),
  setUnauthenticated: () => set({ status: 'unauthenticated', user: null }),
  reset: () => set({ status: 'loading', user: null }),
}));
