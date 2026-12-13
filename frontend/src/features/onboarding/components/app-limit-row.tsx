import { CaretDownIcon } from 'phosphor-react-native';
import { Pressable, View } from 'react-native';
import { ToggleSwitch } from '@/components/ui/switch';
import { AppText } from '@/components/ui/text';
import { formatDuration } from '@/lib/format';
import { RADII } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme-colors';
import type { OnboardingAppCandidate } from '../default-apps';

/** Props for one selectable app row on Batas aplikasi. */
export type AppLimitRowProps = {
  app: OnboardingAppCandidate;
  disabled?: boolean;
  onToggle: (appId: string, enabled: boolean) => void;
  onEditLimit: (appId: string) => void;
};

/** Displays one app with its 7-day average, editable limit pill, and toggle switch. */
export function AppLimitRow({
  app,
  disabled = false,
  onToggle,
  onEditLimit,
}: AppLimitRowProps) {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const IconComponent = app.icon;
  const averageText = `Rata-rata ${formatDuration(app.averageMinutes)} sehari`;

  return (
    <View
      testID={`app-limit-row-${app.id}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: RADII.md,
        backgroundColor: colors.surface,
        borderWidth: isDark ? 1 : 0,
        borderColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: RADII.sm,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surface2,
        }}
      >
        <IconComponent size={22} weight="fill" color={colors.text} />
      </View>

      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="callout" numberOfLines={1}>
          {app.label}
        </AppText>
        <AppText variant="footnote" tone="muted" numberOfLines={1}>
          {averageText}
        </AppText>
      </View>

      {app.enabled ? (
        <Pressable
          testID={`app-limit-pill-${app.id}`}
          accessibilityRole="button"
          accessibilityLabel={`Ubah batas ${app.label}, sekarang ${app.limitMinutes} menit`}
          disabled={disabled}
          onPress={() => onEditLimit(app.id)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            height: 40,
            paddingLeft: 12,
            paddingRight: 8,
            borderRadius: RADII.pill,
            backgroundColor: pressed ? colors.border : colors.surface2,
          })}
        >
          <AppText variant="callout" tabular>
            {app.limitMinutes}m
          </AppText>
          <CaretDownIcon size={14} weight="regular" color={colors.textMuted} />
        </Pressable>
      ) : null}

      <ToggleSwitch
        testID={`app-limit-switch-${app.id}`}
        value={app.enabled}
        disabled={disabled}
        accessibilityLabel={`Batasi ${app.label}`}
        onValueChange={(nextEnabled) => onToggle(app.id, nextEnabled)}
      />
    </View>
  );
}
