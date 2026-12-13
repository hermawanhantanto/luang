import { create } from 'zustand';

const DEFAULT_AWAKE_HOURS = 270280;

type OnboardingDraftState = {
  awakeHours: number;
  birthDate: string | null;
  gender: string | null;
  setDraft: (draft: Partial<Pick<OnboardingDraftState, 'awakeHours' | 'birthDate' | 'gender'>>) => void;
  resetDraft: () => void;
};

/** Holds pre-signup onboarding data between the reveal and account creation steps. */
export const useOnboardingDraftStore = create<OnboardingDraftState>()((set) => ({
  awakeHours: DEFAULT_AWAKE_HOURS,
  birthDate: null,
  gender: null,
  setDraft: (draft) => set((state) => ({ ...state, ...draft })),
  resetDraft: () =>
    set({ awakeHours: DEFAULT_AWAKE_HOURS, birthDate: null, gender: null }),
}));
