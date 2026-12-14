import { CheckIcon, StarIcon } from 'phosphor-react-native';
import { Pressable, View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { formatDuration } from '@/lib/format';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { activityMinutes, describeActivityMeta, isDone } from '../activities.helpers';
import type { TodayActivity } from '../types';

/** Props for one activity row on Home. */
export type ActivityRowProps = {
  activity: TodayActivity;
  onCheck: (activity: TodayActivity) => void;
  onOpen: (activity: TodayActivity) => void;
};

/** What TalkBack reads for the row body: name, star, done state and the time/plan line. */
function describeRowForTalkBack(activity: TodayActivity, done: boolean, meta: string): string {
  const parts = [activity.name, activity.isPrio ? 'berbintang' : null, done ? 'selesai' : 'belum selesai', meta || null];
  const label = parts.filter(Boolean).join(', ');
  return label;
}

/**
 * Activity row: the check circle ticks or unticks; the rest (name with star, time/plan/repeat
 * line, minutes) opens the activity's options.
 */
export function ActivityRow({ activity, onCheck, onOpen }: ActivityRowProps) {
  const colors = useThemeColors();
  const done = isDone(activity);
  const minutes = activityMinutes(activity);
  const meta = describeActivityMeta(activity);

  return (
    <View
      testID={`activity-row-${activity.id}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingLeft: 12,
        borderRadius: RADII.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.cardHairline,
      }}
    >
      <Pressable
        testID={`activity-check-${activity.id}`}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`${done ? 'Batalkan centang' : 'Centang'}: ${activity.name}`}
        hitSlop={11}
        onPress={() => onCheck(activity)}
        style={({ pressed }) => ({
          opacity: pressed ? 0.6 : 1,
          width: 26,
          height: 26,
          borderRadius: RADII.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: done ? colors.primary : 'transparent',
          borderWidth: done ? 0 : 2,
          borderColor: colors.control,
        })}
      >
        {done ? <CheckIcon size={14} weight="bold" color={colors.onPrimary} /> : null}
      </Pressable>

      <Pressable
        testID={`activity-open-${activity.id}`}
        accessibilityRole="button"
        accessibilityLabel={describeRowForTalkBack(activity, done, meta)}
        accessibilityHint="Buka pilihan aktivitas"
        onPress={() => onOpen(activity)}
        style={({ pressed }) => ({
          flex: 1,
          minHeight: 44,
          paddingVertical: 12,
          paddingRight: 16,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <AppText variant="callout" numberOfLines={1} style={{ flexShrink: 1 }}>
              {activity.name}
            </AppText>
            {activity.isPrio ? (
              <StarIcon testID={`activity-star-${activity.id}`} size={14} weight="fill" color={colors.primaryInk} />
            ) : null}
          </View>
          {meta ? (
            <AppText variant="footnote" tone="muted" numberOfLines={1} style={{ fontSize: 12 }}>
              {meta}
            </AppText>
          ) : null}
        </View>

        {minutes ? (
          <AppText variant="footnote" tone={done ? 'default' : 'muted'} tabular style={{ fontWeight: '600' }}>
            {formatDuration(minutes)}
          </AppText>
        ) : null}
      </Pressable>
    </View>
  );
}
