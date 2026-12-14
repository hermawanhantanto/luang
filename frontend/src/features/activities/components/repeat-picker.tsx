import { View } from 'react-native';
import { Chip } from '@/components/ui/chip';
import { AppText } from '@/components/ui/text';
import { REPEAT_PRESET_KEYS } from '../add-activity.defaults';
import { describeRepeatHint } from '../add-activity.helpers';
import { REPEAT_PRESETS } from '../constants';
import type { AddActivityFormValues } from '../schemas';

type RepeatPreset = AddActivityFormValues['repeatPreset'];

/** Props for the repeat schedule options. */
export type RepeatPickerProps = {
  value: RepeatPreset;
  today: number;
  onChange: (value: RepeatPreset) => void;
};

/** Tiap hari, Hari kerja or Weekend, with a hint on whether it shows up today. */
export function RepeatPicker({ value, today, onChange }: RepeatPickerProps) {
  return (
    <View style={{ gap: 8 }}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Jadwal ulang" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {REPEAT_PRESET_KEYS.map((key) => (
          <Chip
            role="radio"
            key={key}
            testID={`add-repeat-${key}`}
            label={REPEAT_PRESETS[key].label}
            selected={value === key}
            onPress={() => onChange(key)}
          />
        ))}
      </View>
      <AppText testID="add-repeat-hint" variant="footnote" tone="muted">
        {describeRepeatHint(REPEAT_PRESETS[value].days, today)}
      </AppText>
    </View>
  );
}
