import { useMutation } from '@tanstack/react-query';
import { useSessionStore } from '@/features/auth/session.store';
import { ApiError } from '@/lib/api-error';
import { createAppsRequest } from './api';
import { useOnboardingDraftStore } from './draft.store';
import type { CreateAppsPayload, TrackedApp } from './schemas';

/** Converts a POST /api/apps error into calm Indonesian feedback copy. */
export function getSaveAppLimitsErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isNetworkError) {
      return 'Tidak bisa terhubung ke server. Cek koneksi internetmu lalu coba lagi.';
    }
    if (error.status === 400) {
      return 'Data batas aplikasi belum valid. Cek lagi pilihanmu.';
    }
  }
  return 'Gagal menyimpan batas aplikasi. Coba lagi sebentar lagi.';
}

/** Mutation hook calling POST /api/apps and completing onboarding on success. */
export function useSaveAppLimitsMutation() {
  const completeOnboarding = useSessionStore((state) => state.completeOnboarding);
  const resetDraft = useOnboardingDraftStore((state) => state.resetDraft);

  const mutation = useMutation<TrackedApp[], unknown, CreateAppsPayload>({
    mutationFn: async (payload: CreateAppsPayload) => {
      const savedApps = await createAppsRequest(payload);
      return savedApps;
    },
    onSuccess: () => {
      resetDraft();
      completeOnboarding();
    },
  });

  return mutation;
}
