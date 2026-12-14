import { MicrophoneIcon, WaveformIcon } from 'phosphor-react-native';
import { Pressable } from 'react-native';
import { AppText } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { FAB_LABELS } from '../constants';
import type { DayPart } from '../types';

/** Props for the floating voice button. */
export type VoiceFabProps = {
  dayPart: DayPart;
  onPress: () => void;
};

/** Lime extended FAB that plans the day in the morning, adds by voice during the day, and recaps at night. */
export function VoiceFab({ dayPart, onPress }: VoiceFabProps) {
  const colors = useThemeColors();
  const IconComponent = dayPart === 'night' ? WaveformIcon : MicrophoneIcon;

  return (
    <Pressable
      testID="voice-fab"
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        position: 'absolute',
        right: 16,
        bottom: 16,
        height: 56,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingLeft: 16,
        paddingRight: 20,
        borderRadius: RADII.md,
        backgroundColor: colors.primary,
        transform: [{ scale: pressed ? 0.96 : 1 }],
        elevation: 6,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
      })}
    >
      <IconComponent size={24} weight="fill" color={colors.onPrimary} />
      <AppText variant="callout" tone="onPrimary">
        {FAB_LABELS[dayPart]}
      </AppText>
    </Pressable>
  );
}
