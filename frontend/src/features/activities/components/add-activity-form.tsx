import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field-error';
import { AppText } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { ToggleRow } from '@/components/ui/toggle-row';
import { useToastStore } from '@/lib/toast.store';
import { FONTS } from '@/theme/tokens';
import { ADD_ACTIVITY_DEFAULTS } from '../add-activity.defaults';
import {
  buildCreateActivityPayload,
  describeCreatedActivity,
  maskTimeInput,
} from '../add-activity.helpers';
import { MAX_ACTIVITY_NAME_LENGTH } from '../constants';
import { addActivityFormSchema, type AddActivityFormValues } from '../schemas';
import { getCreateActivityErrorMessage, useCreateActivityMutation } from '../use-create-activity';
import { DurationField } from './duration-field';
import { RepeatPicker } from './repeat-picker';

/** Props for the "Aktivitas baru" form. */
export type AddActivityFormProps = {
  today: number;
  onSaved: () => void;
};

function FieldLabel({ text }: { text: string }) {
  return (
    <AppText variant="footnote" style={{ fontFamily: FONTS.bodySemiBold }}>
      {text}
    </AppText>
  );
}

/** Form that saves a one-off activity for today, or a routine when "Ulangi" is on. */
export function AddActivityForm({ today, onSaved }: AddActivityFormProps) {
  const showToast = useToastStore((state) => state.showToast);
  const createMutation = useCreateActivityMutation();
  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<AddActivityFormValues>({
    resolver: zodResolver(addActivityFormSchema),
    defaultValues: ADD_ACTIVITY_DEFAULTS,
  });
  const repeat = useWatch({ control, name: 'repeat' });
  const isSaving = createMutation.isPending || isSubmitting;

  const submit = handleSubmit((values) => {
    if (createMutation.isPending) {
      return;
    }
    createMutation.mutate(buildCreateActivityPayload(values), {
      onSuccess: (created) => {
        showToast(describeCreatedActivity(created, values, today));
        onSaved();
      },
    });
  });

  return (
    <View testID="add-activity-form" style={{ gap: 16 }}>
      <AppText variant="title" accessibilityRole="header">
        Aktivitas baru
      </AppText>

      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <TextField
            inputTestID="add-name-input"
            label="Nama"
            placeholder="Baca 20 halaman"
            maxLength={MAX_ACTIVITY_NAME_LENGTH}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.name?.message}
            returnKeyType="done"
          />
        )}
      />

      <View style={{ gap: 8 }}>
        <FieldLabel text="Durasi rencana" />
        <DurationField control={control} label="Durasi rencana" testIDPrefix="add-duration" error={errors.customHours?.message} />
      </View>

      <Controller
        control={control}
        name="plannedTime"
        render={({ field }) => (
          <TextField
            inputTestID="add-time-input"
            label="Jam mulai (opsional)"
            placeholder="--:--"
            keyboardType="number-pad"
            maxLength={5}
            value={field.value}
            onChangeText={(next) => field.onChange(maskTimeInput(next))}
            onBlur={field.onBlur}
            error={errors.plannedTime?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="repeat"
        render={({ field }) => (
          <ToggleRow
            testID="add-repeat-switch"
            title="Ulangi"
            description="Simpan sebagai rutinitas yang muncul sendiri."
            value={field.value}
            onValueChange={field.onChange}
          />
        )}
      />

      {repeat ? (
        <Controller
          control={control}
          name="repeatPreset"
          render={({ field }) => <RepeatPicker value={field.value} today={today} onChange={field.onChange} />}
        />
      ) : null}

      <Controller
        control={control}
        name="isPrio"
        render={({ field }) => (
          <ToggleRow
            testID="add-star-switch"
            title="Beri bintang"
            description="Hari dihitung menang kalau semua yang berbintang selesai."
            value={field.value}
            onValueChange={field.onChange}
          />
        )}
      />

      {createMutation.isError ? (
        <FieldError testID="add-activity-error" message={getCreateActivityErrorMessage(createMutation.error)} />
      ) : null}

      <Button
        testID="add-activity-submit"
        label="Tambah"
        loadingLabel="Menyimpan..."
        loading={isSaving}
        onPress={() => {
          createMutation.reset();
          void submit();
        }}
      />
    </View>
  );
}
