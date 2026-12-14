import { View } from 'react-native';
import { ToggleSwitch } from './switch';
import { AppText } from './text';

/** Props for a labelled switch row. */
export type ToggleRowProps = {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
  testID?: string;
  disabled?: boolean;
};

/** Title and description on the left, switch on the right (e.g. "Ulangi", "Beri bintang"). */
export function ToggleRow({ title, description, value, onValueChange, testID, disabled }: ToggleRowProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="callout">{title}</AppText>
        <AppText variant="footnote" tone="muted">
          {description}
        </AppText>
      </View>
      <ToggleSwitch
        testID={testID}
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={title}
        disabled={disabled}
      />
    </View>
  );
}
