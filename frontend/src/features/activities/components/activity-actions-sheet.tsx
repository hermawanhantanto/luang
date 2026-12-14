import { TrashIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { useThemeColors } from '@/theme/use-theme-colors';
import { describeActivityMeta, formatRepeatDays } from '../activities.helpers';
import type { TodayActivity } from '../types';
import { useDeleteActivityMutation } from '../use-delete-activity';
import { ActivitySheetHeader } from './activity-sheet-header';
import { RoutineNotice } from './routine-notice';

/** Props for the actions sheet; it is open while `activity` is set. */
export type ActivityActionsSheetProps = {
  activity: TodayActivity | null;
  onClose: () => void;
};

/** "Pilihan aktivitas": shows the activity and lets the user delete it, or cancel. */
export function ActivityActionsSheet({ activity, onClose }: ActivityActionsSheetProps) {
  const colors = useThemeColors();
  const deleteMutation = useDeleteActivityMutation();

  const remove = () => {
    if (!activity) {
      return;
    }
    deleteMutation.mutate(activity);
    onClose();
  };

  return (
    <BottomSheet testID="activity-actions-sheet" visible={activity !== null} onClose={onClose} accessibilityLabel="Pilihan aktivitas">
      {activity ? (
        <View style={{ gap: 16 }}>
          <ActivitySheetHeader name={activity.name} subtitle={describeActivityMeta(activity)} />
          {activity.routine ? <RoutineNotice repeatLabel={formatRepeatDays(activity.routine.daysOfWeek)} /> : null}
          <View style={{ gap: 8 }}>
            <Button
              testID="activity-delete-button"
              variant="danger"
              label="Hapus aktivitas"
              icon={<TrashIcon size={18} color={colors.danger} />}
              onPress={remove}
            />
            <Button testID="activity-actions-cancel" variant="ghost" label="Batal" onPress={onClose} />
          </View>
        </View>
      ) : null}
    </BottomSheet>
  );
}
