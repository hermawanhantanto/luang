import { useMutation } from '@tanstack/react-query';
import { useSessionStore } from '@/features/auth/session.store';
import type { AuthUser } from '@/features/auth/types';
import { ApiError } from '@/lib/api-error';
import { updateProfileRequest } from './api';
import { useOnboardingDraftStore } from './draft.store';
import type { UpdateProfilePayload } from './schemas';

/** Converts a PATCH /api/me error into calm Indonesian feedback. */
export function getUpdateProfileErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isNetworkError) {
      return 'Tidak bisa terhubung ke server. Cek koneksi internetmu lalu coba lagi.';
    }
    if (error.status === 400) {
      return 'Tanggal lahir belum sesuai. Cek lagi tanggal, bulan, dan tahunmu.';
    }
  }
  return 'Gagal menyimpan data diri. Coba lagi sebentar lagi.';
}

/** Mutation hook calling PATCH /api/me and syncing the updated profile into session store. */
export function useUpdateProfileMutation() {
  const updateUserProfile = useSessionStore((state) => state.updateUserProfile);
  const setDraft = useOnboardingDraftStore((state) => state.setDraft);

  const mutation = useMutation<AuthUser, unknown, UpdateProfilePayload>({
    mutationFn: async (payload: UpdateProfilePayload) => {
      const profile = await updateProfileRequest(payload);
      return profile;
    },
    onSuccess: (profile) => {
      updateUserProfile(profile);
      setDraft({
        birthDate: profile.dateOfBirth ?? null,
        gender: profile.gender ?? null,
        awakeHours: profile.remainingHours ?? undefined,
      });
    },
  });

  return mutation;
}
