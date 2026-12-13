import { create } from 'zustand';
import type { AuthUser } from './types';

/** High-level session lifecycle used by Expo Router Stack.Protected guards. */
export type SessionStatus = 'loading' | 'unauthenticated' | 'setup' | 'ready';

/** Determines whether an authenticated user still needs to finish onboarding. */
export function needsOnboarding(user: AuthUser): boolean {
  const missingBirthDate = !user.dateOfBirth;
  return missingBirthDate;
}

type SessionStoreState = {
  status: SessionStatus;
  user: AuthUser | null;
  setAuthenticated: (user: AuthUser) => void;
  updateUserProfile: (user: AuthUser) => void;
  completeOnboarding: () => void;
  setUnauthenticated: () => void;
  reset: () => void;
};

/** Stores the active authentication state driving root route protection. */
export const useSessionStore = create<SessionStoreState>()((set) => ({
  status: 'loading',
  user: null,
  setAuthenticated: (user) => {
    const nextStatus: SessionStatus = needsOnboarding(user) ? 'setup' : 'ready';
    set({ status: nextStatus, user });
  },
  updateUserProfile: (user) => set((state) => ({ ...state, user })),
  completeOnboarding: () => set((state) => ({ ...state, status: 'ready' })),
  setUnauthenticated: () => set({ status: 'unauthenticated', user: null }),
  reset: () => set({ status: 'loading', user: null }),
}));
