import { ScrollView } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import type { TodayActivity } from '../types';
import { TickActivityForm } from './tick-activity-form';

/** Props for the tick bottom sheet; it is open while `activity` is set. */
export type TickActivitySheetProps = {
  activity: TodayActivity | null;
  activities: TodayActivity[];
  onClose: () => void;
};

/** Bottom sheet that logs how long an activity took; the form remounts per activity. */
export function TickActivitySheet({ activity, activities, onClose }: TickActivitySheetProps) {
  return (
    <BottomSheet testID="tick-activity-sheet" visible={activity !== null} onClose={onClose} accessibilityLabel="Catat durasi">
      <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {activity ? (
          <TickActivityForm key={activity.id} activity={activity} activities={activities} onDone={onClose} />
        ) : null}
      </ScrollView>
    </BottomSheet>
  );
}
