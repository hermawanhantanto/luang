import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api-error';
import { useToastStore } from '@/lib/toast.store';
import { updateActivityStatusRequest } from './api';
import { activitiesKeys } from './queries';
import type { UpdateActivityStatusPayload } from './schemas';
import { applyStatusChange } from './tick-activity.helpers';
import type { TodayActivity } from './types';

/** Which activity to change, how, and the toast to show once the server agrees. */
export type UpdateActivityStatusVariables = {
  id: string;
  payload: UpdateActivityStatusPayload;
  successMessage: string;
};

/** The changed activity's status before the optimistic update, to restore on failure. */
type Previous = { actualMinutes: number | null } | null;

const UPDATE_STATUS_MUTATION_KEY = ['activities', 'update-status'] as const;

/** Calm Indonesian copy for a failed tick or untick. */
export function getUpdateActivityErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isNetworkError) {
      return 'Tidak bisa terhubung ke server. Cek koneksi internetmu lalu coba lagi.';
    }
    if (error.isConflict) {
      return 'Hari ini sudah ditutup, jadi aktivitasnya tidak bisa diubah lagi.';
    }
    if (error.status === 404) {
      return 'Aktivitas ini sudah tidak ada, jadi daftarnya dimuat ulang.';
    }
  }
  return 'Perubahan belum tersimpan. Coba lagi sebentar lagi.';
}

function findActivity(lists: [readonly unknown[], TodayActivity[] | undefined][], id: string): TodayActivity | undefined {
  const found = lists.flatMap(([, activities]) => activities ?? []).find((activity) => activity.id === id);
  return found;
}

/**
 * Ticks or unticks an activity. The row changes right away; on failure only that row
 * rolls back. Toasts live here, not in `mutate` callbacks, so they still show after the
 * sheet closes, and today's list refetches once the last pending change settles.
 */
export function useUpdateActivityStatusMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const setActivityStatus = (id: string, actualMinutes: number | null) => {
    queryClient.setQueriesData<TodayActivity[]>({ queryKey: activitiesKeys.all }, (activities) =>
      activities ? applyStatusChange(activities, id, actualMinutes) : activities,
    );
  };

  const mutation = useMutation<TodayActivity, unknown, UpdateActivityStatusVariables, Previous>({
    mutationKey: UPDATE_STATUS_MUTATION_KEY,
    mutationFn: async ({ id, payload }) => {
      const activity = await updateActivityStatusRequest(id, payload);
      return activity;
    },
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: activitiesKeys.all });
      const before = findActivity(queryClient.getQueriesData<TodayActivity[]>({ queryKey: activitiesKeys.all }), id);
      setActivityStatus(id, payload.status === 'DONE' ? payload.actualMinutes : null);
      const previous: Previous = before
        ? { actualMinutes: before.status === 'DONE' ? before.actualMinutes : null }
        : null;
      return previous;
    },
    onSuccess: (_activity, { successMessage }) => {
      showToast(successMessage);
    },
    onError: (error, { id }, previous) => {
      if (previous) {
        setActivityStatus(id, previous.actualMinutes);
      }
      showToast(getUpdateActivityErrorMessage(error));
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: UPDATE_STATUS_MUTATION_KEY }) === 1) {
        void queryClient.invalidateQueries({ queryKey: activitiesKeys.all });
      }
    },
  });
  return mutation;
}
