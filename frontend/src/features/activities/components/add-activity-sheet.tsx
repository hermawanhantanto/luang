import { ScrollView } from 'react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { AddActivityForm } from './add-activity-form';

/** Props for the add-activity bottom sheet. */
export type AddActivitySheetProps = {
  visible: boolean;
  today: number;
  onClose: () => void;
};

/** Bottom sheet holding the "Aktivitas baru" form; it mounts fresh each time it opens. */
export function AddActivitySheet({ visible, today, onClose }: AddActivitySheetProps) {
  return (
    <BottomSheet testID="add-activity-sheet" visible={visible} onClose={onClose} accessibilityLabel="Tambah aktivitas">
      <ScrollView
        style={{ flexShrink: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AddActivityForm today={today} onSaved={onClose} />
      </ScrollView>
    </BottomSheet>
  );
}
