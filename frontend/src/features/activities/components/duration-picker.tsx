import { TextInput, View } from 'react-native';
import { Chip } from '@/components/ui/chip';
import { FieldError } from '@/components/ui/field-error';
import { AppText } from '@/components/ui/text';
import { formatDuration } from '@/lib/format';
import { FONTS, RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { DURATION_PRESETS } from '../constants';
import type { DurationValues } from '../schemas';

type DurationChoice = DurationValues['duration'];

/** Props for the planned-duration picker. */
export type DurationPickerProps = {
  choice: DurationChoice;
  customHours: string;
  customMinutes: string;
  error?: string;
  /** Spoken name of the chip group. */
  label: string;
  /** Prefix for chip, input and error test IDs. */
  testIDPrefix: string;
  onChoiceChange: (choice: DurationChoice) => void;
  onCustomHoursChange: (value: string) => void;
  onCustomMinutesChange: (value: string) => void;
};

function UnitInput({ testID, label, unit, value, onChangeText, hasError }: {
  testID: string;
  label: string;
  unit: string;
  value: string;
  onChangeText: (value: string) => void;
  hasError: boolean;
}) {
  const colors = useThemeColors();

  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <TextInput
        testID={testID}
        accessibilityLabel={label}
        value={value}
        onChangeText={(next) => onChangeText(next.replace(/\D/g, '').slice(0, 4))}
        keyboardType="number-pad"
        placeholder="0"
        placeholderTextColor={colors.textMuted}
        style={{
          flex: 1,
          minWidth: 0,
          height: 52,
          borderRadius: RADII.sm,
          borderWidth: 1,
          borderColor: hasError ? colors.danger : colors.control,
          backgroundColor: colors.surface,
          color: colors.text,
          textAlign: 'center',
          fontFamily: FONTS.bodyRegular,
          fontSize: 16,
        }}
      />
      <AppText variant="footnote" tone="muted">
        {unit}
      </AppText>
    </View>
  );
}

/** Duration chips (15m, 30m, 1j, 2j, Lainnya); "Lainnya" reveals hours and minutes up to 24 hours. */
export function DurationPicker({
  choice,
  customHours,
  customMinutes,
  error,
  label,
  testIDPrefix,
  onChoiceChange,
  onCustomHoursChange,
  onCustomMinutesChange,
}: DurationPickerProps) {
  const isCustom = choice === 'custom';

  return (
    <View style={{ gap: 12 }}>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {DURATION_PRESETS.map((minutes) => (
          <Chip
            role="radio"
            key={minutes}
            testID={`${testIDPrefix}-${minutes}`}
            label={formatDuration(minutes)}
            selected={choice === String(minutes)}
            onPress={() => onChoiceChange(String(minutes) as DurationChoice)}
          />
        ))}
        <Chip role="radio" testID={`${testIDPrefix}-custom`} label="Lainnya" selected={isCustom} onPress={() => onChoiceChange('custom')} />
      </View>

      {isCustom ? (
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <UnitInput testID={`${testIDPrefix}-hours`} label="Jam" unit="jam" value={customHours} onChangeText={onCustomHoursChange} hasError={Boolean(error)} />
            <UnitInput testID={`${testIDPrefix}-minutes`} label="Menit" unit="menit" value={customMinutes} onChangeText={onCustomMinutesChange} hasError={Boolean(error)} />
          </View>
          {error ? (
            <FieldError testID={`${testIDPrefix}-error`} message={error} />
          ) : (
            <AppText variant="footnote" tone="muted">
              Maksimal 24 jam.
            </AppText>
          )}
        </View>
      ) : null}
    </View>
  );
}
