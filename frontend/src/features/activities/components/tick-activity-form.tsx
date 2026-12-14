import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircleIcon } from 'phosphor-react-native';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { resolveDurationMinutes } from '../duration.helpers';
import { tickActivityFormSchema, type TickActivityFormValues } from '../schemas';
import { describeTickQuestion, describeTicked, tickDefaults } from '../tick-activity.helpers';
import type { TodayActivity } from '../types';
import { useUpdateActivityStatusMutation } from '../use-update-activity-status';
import { DurationField } from './duration-field';

/** Props for the "Berapa lama tadi?" form. */
export type TickActivityFormProps = {
  activity: TodayActivity;
  activities: TodayActivity[];
  onDone: () => void;
};

/** Asks how long an activity took, starting on its planned duration, then ticks it and closes right away. */
export function TickActivityForm({ activity, activities, onDone }: TickActivityFormProps) {
  const colors = useThemeColors();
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
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: RADII.sm,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.surface2,
          }}
        >
          <CheckCircleIcon size={26} color={colors.textMuted} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="title" accessibilityRole="header" numberOfLines={2}>
            {activity.name}
          </AppText>
          <AppText variant="footnote" tone="muted">
            {describeTickQuestion(activity)}
          </AppText>
        </View>
      </View>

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
