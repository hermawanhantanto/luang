import { PlusIcon } from 'phosphor-react-native';
import { Pressable } from 'react-native';
import { AppText } from '@/components/ui/text';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for the dashed "Tambah aktivitas" row. */
export type AddActivityButtonProps = {
  onPress: () => void;
};

/** Dashed full-width row under the activity list that opens the add form. */
export function AddActivityButton({ onPress }: AddActivityButtonProps) {
  const colors = useThemeColors();

  return (
    <Pressable
      testID="add-activity-button"
      accessibilityRole="button"
      accessibilityLabel="Tambah aktivitas"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 52,
        marginTop: 4,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderRadius: RADII.md,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: colors.control,
        backgroundColor: pressed ? colors.surface : 'transparent',
      })}
    >
      <PlusIcon size={18} weight="bold" color={colors.text} />
      <AppText variant="callout">Tambah aktivitas</AppText>
    </Pressable>
  );
}
