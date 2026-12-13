import { useMutation } from '@tanstack/react-query';
import { ApiError } from '@/lib/api-error';
import { signInWithCredentials } from './api';
import type { SignInInput } from './schemas';
import { useSessionStore } from './session.store';

/** Converts a sign-in API error into calm, non-leaking Indonesian feedback copy. */
export function getSignInErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isUnauthorized) {
      return 'Email atau kata sandi tidak cocok. Coba ketik ulang kata sandinya.';
    }
    if (error.isNetworkError) {
      return 'Tidak bisa terhubung ke server. Cek koneksi internetmu lalu coba lagi.';
    }
  }
  return 'Gagal masuk. Coba lagi sebentar lagi.';
}

/** Mutation hook executing sign-in and updating the global session store on success. */
export function useSignInMutation() {
  const setAuthenticated = useSessionStore((state) => state.setAuthenticated);

  const mutation = useMutation({
    mutationFn: async (input: SignInInput) => {
      const user = await signInWithCredentials(input);
      return user;
    },
    onSuccess: (user) => {
      setAuthenticated(user);
    },
  });

  return mutation;
}
