import { useController, type Control } from 'react-hook-form';
import type { AddActivityFormValues } from '../schemas';
import { DurationPicker } from './duration-picker';

/** Props for the form-bound duration picker. */
export type DurationFieldProps = {
  control: Control<AddActivityFormValues>;
  error?: string;
};

/** Binds the duration chip and the custom hours/minutes fields to the add form. */
export function DurationField({ control, error }: DurationFieldProps) {
  const { field: duration } = useController({ control, name: 'duration' });
  const { field: hours } = useController({ control, name: 'customHours' });
  const { field: minutes } = useController({ control, name: 'customMinutes' });

  return (
    <DurationPicker
      choice={duration.value}
      customHours={hours.value}
      customMinutes={minutes.value}
      error={error}
      onChoiceChange={duration.onChange}
      onCustomHoursChange={hours.onChange}
      onCustomMinutesChange={minutes.onChange}
    />
  );
}
