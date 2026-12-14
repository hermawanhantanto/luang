import { SnowflakeIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { AppText } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Calm notice shown once an app passes its limit, explaining how the weekly freeze can keep the streak. */
export function FreezeNotice() {
  const colors = useThemeColors();

  return (
    <View
      testID="freeze-notice"
      style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 16, borderRadius: RADII.md, backgroundColor: colors.freezeSoft }}
    >
      <SnowflakeIcon size={22} weight="fill" color={colors.freeze} />
      <View style={{ flex: 1, gap: 4 }}>
        <AppText variant="callout">Ada aplikasi yang lewat batas</AppText>
        <AppText variant="footnote" style={{ opacity: 0.8 }}>
          Kalau freeze minggu ini masih ada, freeze dipakai otomatis tengah malam supaya streak-mu tetap aman.
        </AppText>
      </View>
    </View>
  );
}
