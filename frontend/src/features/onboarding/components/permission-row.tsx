import { CheckCircleIcon, type Icon } from 'phosphor-react-native';
import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { FONTS, RADII } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme-colors';
import type { PermissionKind, PermissionState } from '../permissions-adapter';

/** Props for one permission card on the Izin screen. */
export type PermissionRowProps = {
  kind: PermissionKind;
  icon: Icon;
  title: string;
  description: string;
  required?: boolean;
  status: PermissionState;
  onRequest: () => void;
  onOpenSettings: () => void;
};

/** Displays a single permission row with one-line reason and action button or granted check. */
export function PermissionRow({
  kind,
  icon: IconComponent,
  title,
  description,
  required = false,
  status,
  onRequest,
  onOpenSettings,
}: PermissionRowProps) {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';

  return (
    <View
      testID={`permission-row-${kind}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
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
        <IconComponent size={22} weight="regular" color={colors.text} />
      </View>

      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <AppText variant="callout">{title}</AppText>
          {required ? (
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: RADII.pill,
                backgroundColor: colors.primarySoft,
              }}
            >
              <AppText
                style={{
                  fontFamily: FONTS.bodyBold,
                  fontSize: 11,
                  lineHeight: 14,
                  color: colors.text,
                }}
              >
                Wajib
              </AppText>
            </View>
          ) : null}
        </View>

        <AppText variant="footnote" tone="muted">
          {description}
        </AppText>
      </View>

      {status === 'granted' ? (
        <View
          testID={`permission-granted-${kind}`}
          accessible
          accessibilityLabel={`${title} diizinkan`}
          style={{
            width: 48,
            height: 48,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CheckCircleIcon size={28} weight="fill" color={colors.primaryInk} />
        </View>
      ) : status === 'denied' ? (
        <Button
          testID={`permission-open-${kind}`}
          label="Buka"
          size="sm"
          variant="outline"
          accessibilityLabel={`Buka pengaturan untuk ${title}`}
          onPress={onOpenSettings}
        />
      ) : (
        <Button
          testID={`permission-allow-${kind}`}
          label="Izinkan"
          size="sm"
          variant="tonal"
          accessibilityLabel={`Izinkan ${title}`}
          onPress={onRequest}
        />
      )}
    </View>
  );
}
