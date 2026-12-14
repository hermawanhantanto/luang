import { View } from 'react-native';
import { ActivityRow } from '@/features/activities/components/activity-row';
import { AddActivityButton } from '@/features/activities/components/add-activity-button';
import type { StarProgress, TodayActivity } from '@/features/activities/types';
import { EmptyPlan } from './empty-plan';
import { SectionHeader } from './section-header';

/** Props for the "Aktivitas" section. */
export type ActivitiesSectionProps = {
  activities: TodayActivity[];
  stars: StarProgress;
  onPlan: () => void;
  onAdd: () => void;
  onCheck: (activity: TodayActivity) => void;
  onOpen: (activity: TodayActivity) => void;
};

/** Today's activities in API order (starred first) with the add button, or the empty plan prompt. */
export function ActivitiesSection({ activities, stars, onPlan, onAdd, onCheck, onOpen }: ActivitiesSectionProps) {
  if (activities.length === 0) {
    return <EmptyPlan onPlan={onPlan} onType={onAdd} />;
  }

  return (
    <View testID="activities-section" style={{ gap: 8 }}>
      <SectionHeader title="Aktivitas" trailing={`${stars.done}/${stars.total} bintang`} />
      {activities.map((activity) => (
        <ActivityRow key={activity.id} activity={activity} onCheck={onCheck} onOpen={onOpen} />
      ))}
      <AddActivityButton onPress={onAdd} />
    </View>
  );
}
