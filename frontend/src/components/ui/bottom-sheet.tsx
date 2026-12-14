import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Props for the reusable modal bottom sheet matching DESIGN.md. */
export type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  accessibilityLabel: string;
  testID?: string;
  children: ReactNode;
};

/** Accessible bottom sheet with scrim backdrop, grip handle, and rounded-28 top surface. */
export function BottomSheet({
  visible,
  onClose,
  accessibilityLabel,
  testID,
  children,
}: BottomSheetProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1, justifyContent: 'flex-end' }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          testID={testID ? `${testID}-backdrop` : 'bottom-sheet-backdrop'}
          accessibilityRole="button"
          accessibilityLabel="Tutup"
          onPress={onClose}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundColor: 'rgba(10, 11, 13, 0.55)',
          }}
        />

        <View
          testID={testID}
          accessible
          accessibilityLabel={accessibilityLabel}
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: RADII.lg,
            borderTopRightRadius: RADII.lg,
            paddingTop: 10,
            paddingHorizontal: 20,
            paddingBottom: Math.max(insets.bottom, 16) + 12,
            gap: 16,
            borderTopWidth: 1,
            borderColor: colors.border,
          }}
        >
          <View style={{ alignItems: 'center', marginBottom: 4 }}>
            <View
              style={{
                width: 32,
                height: 4,
                borderRadius: RADII.pill,
                backgroundColor: colors.control,
              }}
            />
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
