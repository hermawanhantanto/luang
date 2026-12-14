import { KeyboardIcon, MicrophoneIcon } from 'phosphor-react-native';
import { Pressable, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for the empty activity state. */
export type EmptyPlanProps = {
  onPlan: () => void;
  onType: () => void;
};

/** Shown when today has no activities yet, inviting a voice plan or typing one in. */
export function EmptyPlan({ onPlan, onType }: EmptyPlanProps) {
  const colors = useThemeColors();

  return (
    <View
      testID="activities-empty"
      style={{ alignItems: 'center', gap: 10, padding: 24, borderRadius: RADII.md, backgroundColor: colors.surface }}
    >
      <View
        style={{ width: 56, height: 56, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft }}
      >
        <MicrophoneIcon size={26} weight="fill" color={colors.text} />
      </View>
      <AppText variant="headline" style={{ textAlign: 'center' }}>
        Hari ini mau ngapain aja?
      </AppText>
      <AppText variant="body" tone="muted" style={{ textAlign: 'center' }}>
        Cerita 20 detik, misalnya &quot;kerja sampai jam 12, baca 30 menit, lari sore&quot;. Luang yang nyusun.
      </AppText>
      <Button testID="activities-empty-plan-button" label="Rencanakan hari" onPress={onPlan} />
      <Pressable
        testID="activities-empty-type-button"
        accessibilityRole="button"
        onPress={onType}
        style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16 }}
      >
        <KeyboardIcon size={20} color={colors.text} />
        <AppText variant="callout">Ketik saja</AppText>
      </Pressable>
    </View>
  );
}
