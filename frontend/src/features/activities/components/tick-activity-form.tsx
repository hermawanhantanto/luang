import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { resolveDurationMinutes } from '../duration.helpers';
import { tickActivityFormSchema, type TickActivityFormValues } from '../schemas';
import { describeTickQuestion, describeTicked, tickDefaults } from '../tick-activity.helpers';
import type { TodayActivity } from '../types';
import { useUpdateActivityStatusMutation } from '../use-update-activity-status';
import { ActivitySheetHeader } from './activity-sheet-header';
import { DurationField } from './duration-field';

/** Props for the "Berapa lama tadi?" form. */
export type TickActivityFormProps = {
  activity: TodayActivity;
  activities: TodayActivity[];
  onDone: () => void;
};

/** Asks how long an activity took, starting on its planned duration, then ticks it and closes right away. */
export function TickActivityForm({ activity, activities, onDone }: TickActivityFormProps) {
  const updateMutation = useUpdateActivityStatusMutation();
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<TickActivityFormValues>({
    resolver: zodResolver(tickActivityFormSchema),
    defaultValues: tickDefaults(activity),
  });

  const submit = handleSubmit((values) => {
    const actualMinutes = resolveDurationMinutes(values);
    updateMutation.mutate({
      id: activity.id,
      payload: { status: 'DONE', actualMinutes },
      successMessage: describeTicked(activities, activity, actualMinutes),
    });
    onDone();
  });

  return (
    <View testID="tick-activity-form" style={{ gap: 16 }}>
      <ActivitySheetHeader name={activity.name} subtitle={describeTickQuestion(activity)} />

      <DurationField control={control} label="Durasi sebenarnya" testIDPrefix="tick-duration" error={errors.customHours?.message} />

      <Button
        testID="tick-activity-submit"
        label="Centang"
        disabled={isSubmitting}
        onPress={() => {
          void submit();
        }}
      />
    </View>
  );
}
