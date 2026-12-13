import { HourglassMediumIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Brand icon mark shown at the top of the Sign-in screen. */
export function AuthBrandMark() {
  const colors = useThemeColors();

  return (
    <View
      testID="auth-brand-mark"
      accessible={false}
      style={{
        width: 56,
        height: 56,
        borderRadius: RADII.md,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.hero,
        marginTop: 4,
      }}
    >
      <HourglassMediumIcon size={28} weight="fill" color={colors.primary} />
    </View>
  );
}
