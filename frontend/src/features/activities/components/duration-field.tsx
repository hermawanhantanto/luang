import { useController, type Control } from 'react-hook-form';
import type { DurationValues } from '../schemas';
import { DurationPicker } from './duration-picker';

/** Props for the form-bound duration picker. */
export type DurationFieldProps<T extends DurationValues> = {
  control: Control<T>;
  label: string;
  testIDPrefix: string;
  error?: string;
};

/**
 * Binds the duration chip and the custom hours/minutes fields to any form that has them
 * (the add form and the tick sheet). The cast narrows the form to just those three fields,
 * which React Hook Form cannot infer through a generic.
 */
export function DurationField<T extends DurationValues>({ control: formControl, label, testIDPrefix, error }: DurationFieldProps<T>) {
  const control = formControl as unknown as Control<DurationValues>;
  const { field: duration } = useController({ control, name: 'duration' });
  const { field: hours } = useController({ control, name: 'customHours' });
  const { field: minutes } = useController({ control, name: 'customMinutes' });

  return (
    <DurationPicker
      choice={duration.value}
      customHours={hours.value}
      customMinutes={minutes.value}
      error={error}
      label={label}
      testIDPrefix={testIDPrefix}
      onChoiceChange={duration.onChange}
      onCustomHoursChange={hours.onChange}
      onCustomMinutesChange={minutes.onChange}
    />
  );
}
