import { useMutation } from '@tanstack/react-query';
import { ApiError } from '@/lib/api-error';
import { signUpRequest } from './api';
import type { SignUpInput } from './schemas';
import type { AuthUser } from './types';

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

/** Mutation hook executing POST /api/sign-up without creating a session. */
export function useSignUpMutation() {
  const mutation = useMutation<AuthUser, unknown, SignUpInput>({
    mutationFn: async (input: SignUpInput) => {
      const user = await signUpRequest(input);
      return user;
    },
  });

  return mutation;
}
