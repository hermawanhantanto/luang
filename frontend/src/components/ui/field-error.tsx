import { WarningCircleIcon } from 'phosphor-react-native';
import { View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './text';

/** Props for an inline validation or server error line. */
export type FieldErrorProps = {
  message: string;
  testID?: string;
};

/** Danger icon and message, announced to TalkBack as an alert. */
export function FieldError({ message, testID }: FieldErrorProps) {
  const colors = useThemeColors();

  return (
    <View testID={testID} accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
      <View style={{ marginTop: 1 }}>
        <WarningCircleIcon size={16} weight="fill" color={colors.danger} />
      </View>
      <AppText variant="footnote" tone="danger" style={{ flex: 1 }}>
        {message}
      </AppText>
    </View>
  );
}
