import type { TodayActivity } from './types';
import { useUpdateActivityStatusMutation } from './use-update-activity-status';

/** Returns a handler that puts a ticked activity back to planned. */
export function useUntickActivity() {
  const updateMutation = useUpdateActivityStatusMutation();

  const untick = (activity: TodayActivity) => {
    updateMutation.mutate({
      id: activity.id,
      payload: { status: 'PLANNED' },
      successMessage: `${activity.name} batal dicentang`,
    });
  };
  return untick;
}
