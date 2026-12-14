import { View } from 'react-native';
import { ActivityRow } from '@/features/activities/components/activity-row';
import type { StarProgress, TodayActivity } from '@/features/activities/types';
import { EmptyPlan } from './empty-plan';
import { SectionHeader } from './section-header';

/** Props for the "Aktivitas" section. */
export type ActivitiesSectionProps = {
  activities: TodayActivity[];
  stars: StarProgress;
  onPlan: () => void;
};

/** Today's activities in API order (starred first), or the empty plan prompt. */
export function ActivitiesSection({ activities, stars, onPlan }: ActivitiesSectionProps) {
  if (activities.length === 0) {
    return <EmptyPlan onPlan={onPlan} />;
  }

  return (
    <View testID="activities-section" style={{ gap: 8 }}>
      <SectionHeader title="Aktivitas" trailing={`${stars.done}/${stars.total} bintang`} />
      {activities.map((activity) => (
        <ActivityRow key={activity.id} activity={activity} />
      ))}
    </View>
  );
}
