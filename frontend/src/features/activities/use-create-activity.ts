import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api-error';
import { createActivityRequest } from './api';
import { activitiesKeys } from './queries';
import type { CreateActivityPayload } from './schemas';
import type { CreatedActivity } from './types';

/** Calm Indonesian copy for a failed POST /api/activities. */
export function getCreateActivityErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isNetworkError) {
      return 'Tidak bisa terhubung ke server. Cek koneksi internetmu lalu coba lagi.';
    }
    if (error.isConflict) {
      return 'Hari ini sudah ditutup, jadi aktivitas baru tidak bisa ditambahkan.';
    }
    if (error.status === 400) {
      return 'Data aktivitas belum valid. Cek lagi isiannya.';
    }
  }
  return 'Aktivitas belum tersimpan. Coba lagi sebentar lagi.';
}

/** Saves a new activity or routine and refreshes today's list. */
export function useCreateActivityMutation() {
  const queryClient = useQueryClient();

  const mutation = useMutation<CreatedActivity, unknown, CreateActivityPayload>({
    mutationFn: createActivityRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: activitiesKeys.all });
    },
  });
  return mutation;
}
