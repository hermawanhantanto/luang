import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/lib/api-error';
import { useToastStore } from '@/lib/toast.store';
import { deleteActivityRequest } from './api';
import { activitiesKeys, activityMutationKeys } from './queries';
import type { TodayActivity } from './types';

/** The removed activity, the day list it sat in and its position, to put it back if the server refuses. */
type Removed = { queryKey: readonly unknown[]; activity: TodayActivity; index: number } | null;

/** Calm Indonesian copy for a failed delete. */
export function getDeleteActivityErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isNetworkError) {
      return 'Tidak bisa terhubung ke server. Aktivitasnya belum terhapus.';
    }
    if (error.isConflict) {
      return 'Hari ini sudah ditutup, jadi aktivitasnya tidak bisa dihapus lagi.';
    }
    if (error.status === 404) {
      return 'Aktivitas ini sudah terhapus.';
    }
  }
  return 'Aktivitas belum terhapus. Coba lagi sebentar lagi.';
}

/**
 * Removes one of today's activities. The row disappears right away and comes back in
 * place if the server refuses; toasts live here so they show after the sheet closes.
 */
export function useDeleteActivityMutation() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const mutation = useMutation<void, unknown, TodayActivity, Removed>({
    mutationKey: activityMutationKeys.remove,
    mutationFn: async (activity) => {
      await deleteActivityRequest(activity.id);
    },
    onMutate: async (activity) => {
      await queryClient.cancelQueries({ queryKey: activitiesKeys.all });
      const lists = queryClient.getQueriesData<TodayActivity[]>({ queryKey: activitiesKeys.all });
      const holder = lists.find(([, activities]) => activities?.some((item) => item.id === activity.id));
      if (!holder?.[1]) {
        return null;
      }
      const [queryKey, activities] = holder;
      const removed: Removed = {
        queryKey,
        activity: activities.find((item) => item.id === activity.id) ?? activity,
        index: activities.findIndex((item) => item.id === activity.id),
      };
      queryClient.setQueryData<TodayActivity[]>(
        queryKey,
        activities.filter((item) => item.id !== activity.id),
      );
      return removed;
    },
    onSuccess: (_result, activity) => {
      showToast(`${activity.name} dihapus`);
    },
    onError: (error, _activity, removed) => {
      const notFound = error instanceof ApiError && error.status === 404;
      if (removed && !notFound) {
        const { queryKey, activity, index } = removed;
        queryClient.setQueryData<TodayActivity[]>(queryKey, (activities) =>
          activities && !activities.some((item) => item.id === activity.id)
            ? [...activities.slice(0, index), activity, ...activities.slice(index)]
            : activities,
        );
      }
      showToast(getDeleteActivityErrorMessage(error));
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: activityMutationKeys.all }) === 1) {
        void queryClient.invalidateQueries({ queryKey: activitiesKeys.all });
      }
    },
  });
  return mutation;
}
