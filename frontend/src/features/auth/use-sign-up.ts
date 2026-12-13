import { useMutation } from '@tanstack/react-query';
import { useOnboardingDraftStore } from '@/features/onboarding/draft.store';
import { ApiError } from '@/lib/api-error';
import { signUpAndSignIn, type SignUpOutcome } from './api';
import type { SignUpInput } from './schemas';
import { useSessionStore } from './session.store';

/** Structured feedback mapped from a failed sign-up request. */
export type SignUpErrorFeedback = {
  field: 'email' | 'password';
  message: string;
  isEmailTaken: boolean;
};

/** Converts a sign-up API error into field-level Indonesian feedback. */
export function mapSignUpError(error: unknown): SignUpErrorFeedback {
  if (error instanceof ApiError) {
    if (error.isConflict) {
      const feedback: SignUpErrorFeedback = {
        field: 'email',
        message: 'Email ini sudah punya akun.',
        isEmailTaken: true,
      };
      return feedback;
    }
    if (error.isNetworkError) {
      const feedback: SignUpErrorFeedback = {
        field: 'password',
        message: 'Tidak bisa terhubung ke server. Cek koneksi internetmu lalu coba lagi.',
        isEmailTaken: false,
      };
      return feedback;
    }
  }

  const fallback: SignUpErrorFeedback = {
    field: 'password',
    message: 'Gagal membuat akun. Coba lagi sebentar lagi.',
    isEmailTaken: false,
  };
  return fallback;
}

/** Mutation hook executing sign-up and promoting the session when auto sign-in succeeds. */
export function useSignUpMutation() {
  const setAuthenticated = useSessionStore((state) => state.setAuthenticated);
  const resetDraft = useOnboardingDraftStore((state) => state.resetDraft);

  const mutation = useMutation<SignUpOutcome, unknown, SignUpInput>({
    mutationFn: async (input: SignUpInput) => {
      const outcome = await signUpAndSignIn(input);
      return outcome;
    },
    onSuccess: (outcome) => {
      if (outcome.signedIn) {
        resetDraft();
        setAuthenticated(outcome.user);
      }
    },
  });

  return mutation;
}
