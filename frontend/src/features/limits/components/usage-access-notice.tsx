import { InfoIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import type { UsageSource } from '../types';

/** Props for the notice explaining why limit bars show no real usage. */
export type UsageAccessNoticeProps = {
  source: UsageSource;
  onOpenSettings: () => void;
};

/** Tells the user when usage is sample data or when Usage Access is off, with a way to fix it. */
export function UsageAccessNotice({ source, onOpenSettings }: UsageAccessNoticeProps) {
  const colors = useThemeColors();
  if (source === 'device') {
    return null;
  }

  const messages: Record<Exclude<UsageSource, 'device'>, string> = {
    'no-access': 'Akses penggunaan belum aktif, jadi pemakaian aplikasi belum terbaca.',
    mock: 'Contoh data. Pemakaian asli terbaca setelah aplikasi dipasang di HP Android.',
    unavailable: 'Pemakaian aplikasi belum bisa dibaca. Tarik ke bawah untuk coba lagi.',
  };
  const message = messages[source];

  return (
    <View
      testID={`usage-notice-${source}`}
      style={{ flexDirection: 'row', gap: 10, padding: 14, borderRadius: RADII.md, backgroundColor: colors.surface2 }}
    >
      <InfoIcon size={20} weight="fill" color={colors.textMuted} />
      <View style={{ flex: 1, gap: 8 }}>
        <AppText variant="footnote" tone="muted">
          {message}
        </AppText>
        {source === 'no-access' ? (
          <Button
            testID="usage-notice-open-settings"
            label="Aktifkan akses"
            size="sm"
            variant="outline"
            onPress={onOpenSettings}
            style={{ alignSelf: 'flex-start' }}
          />
        ) : null}
      </View>
    </View>
  );
}
