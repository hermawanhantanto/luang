import { zodResolver } from '@hookform/resolvers/zod';
import { WarningCircleIcon } from 'phosphor-react-native';
import { useRef, type ComponentRef } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, TextInput, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { AuthScreenLayout } from '@/features/auth/components/auth-screen-layout';
import { useSessionStore } from '@/features/auth/session.store';
import { FONTS, RADII } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { validateBirthDateParts } from '../life-hours';
import {
  lifeSetupSchema,
  type GenderChoice,
  type LifeSetupFormValues,
} from '../schemas';
import {
  getUpdateProfileErrorMessage,
  useUpdateProfileMutation,
} from '../use-update-profile';

const GENDER_OPTIONS: { value: GenderChoice; label: string }[] = [
  { value: 'MALE', label: 'Laki-laki' },
  { value: 'FEMALE', label: 'Perempuan' },
  { value: 'SKIP', label: 'Lewati' },
];

/** Props for the Data diri onboarding screen. */
export type LifeSetupScreenProps = {
  onBack?: () => void;
  onSuccess: () => void;
};

function parseInitialParts(dateOfBirth: string | null | undefined) {
  if (!dateOfBirth) {
    return { day: '', month: '', year: '' };
  }
  const [year = '', month = '', day = ''] = dateOfBirth.split('-');
  return { day, month, year };
}

function stripNonDigits(value: string): string {
  const digits = value.replace(/[^0-9]/g, '');
  return digits;
}

/** First onboarding screen after sign-in collecting birth date & optional gender via PATCH /api/me. */
export function LifeSetupScreen({ onBack, onSuccess }: LifeSetupScreenProps) {
  const colors = useThemeColors();
  const user = useSessionStore((state) => state.user);
  const updateProfileMutation = useUpdateProfileMutation();

  const monthInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const yearInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const initialParts = parseInitialParts(user?.dateOfBirth);
  const initialGender: GenderChoice = user?.gender ?? 'SKIP';

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LifeSetupFormValues>({
    resolver: zodResolver(lifeSetupSchema),
    defaultValues: {
      day: initialParts.day,
      month: initialParts.month,
      year: initialParts.year,
      gender: initialGender,
    },
  });

  const [dayValue, monthValue, yearValue] = useWatch({
    control,
    name: ['day', 'month', 'year'],
  });
  const isComplete =
    (dayValue ?? '').trim().length >= 1 &&
    (monthValue ?? '').trim().length >= 1 &&
    (yearValue ?? '').trim().length === 4;
  const isSubmitting = updateProfileMutation.isPending;
  const dateError = errors.year?.message ?? errors.month?.message ?? errors.day?.message;

  const submitForm = handleSubmit((values) => {
    const parsed = validateBirthDateParts(values.day, values.month, values.year);
    if (!parsed.ok) {
      setError('year', { type: 'validate', message: parsed.message });
      return;
    }

    const genderPayload = values.gender === 'SKIP' ? null : values.gender;
    updateProfileMutation.mutate(
      { dateOfBirth: parsed.isoDate, gender: genderPayload },
      {
        onSuccess: () => {
          onSuccess();
        },
        onError: (error) => {
          const message = getUpdateProfileErrorMessage(error);
          setError('year', { type: 'server', message });
        },
      },
    );
  });

  const inputBaseStyle = {
    height: 52,
    minWidth: 0,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: dateError ? colors.danger : colors.control,
    backgroundColor: colors.surface,
    color: colors.text,
    textAlign: 'center' as const,
    fontFamily: FONTS.bodySemiBold,
    fontSize: 16,
    fontVariant: ['tabular-nums' as const],
  };

  return (
    <AuthScreenLayout
      testID="life-setup-screen"
      stepTitle="Langkah 1 dari 4"
      onBack={onBack}
      footer={
        <Button
          testID="life-setup-submit-button"
          label="Hitung sisa waktuku"
          loadingLabel="Menyimpan..."
          variant={isComplete || isSubmitting ? 'primary' : 'tonal'}
          loading={isSubmitting}
          onPress={() => {
            void submitForm();
          }}
        />
      }
    >
      <View style={{ gap: 8 }}>
        <AppText variant="title" accessibilityRole="header">
          Kapan kamu lahir?
        </AppText>
        <AppText variant="body" tone="muted">
          Dipakai untuk menghitung sisa jam sadarmu. Hanya kamu yang bisa melihatnya.
        </AppText>
      </View>

      <View style={{ gap: 8 }}>
        <AppText
          variant="footnote"
          style={{ fontFamily: FONTS.bodySemiBold }}
        >
          Tanggal lahir
        </AppText>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Controller
            control={control}
            name="day"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                testID="dob-day-input"
                accessibilityLabel="Tanggal"
                placeholder="DD"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                maxLength={2}
                value={value}
                onBlur={onBlur}
                onChangeText={(next) => {
                  const digits = stripNonDigits(next);
                  onChange(digits);
                  if (digits.length === 2) {
                    monthInputRef.current?.focus();
                  }
                }}
                editable={!isSubmitting}
                style={[inputBaseStyle, { flex: 1 }]}
              />
            )}
          />

          <Controller
            control={control}
            name="month"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                ref={monthInputRef}
                testID="dob-month-input"
                accessibilityLabel="Bulan"
                placeholder="MM"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                maxLength={2}
                value={value}
                onBlur={onBlur}
                onChangeText={(next) => {
                  const digits = stripNonDigits(next);
                  onChange(digits);
                  if (digits.length === 2) {
                    yearInputRef.current?.focus();
                  }
                }}
                editable={!isSubmitting}
                style={[inputBaseStyle, { flex: 1 }]}
              />
            )}
          />

          <Controller
            control={control}
            name="year"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                ref={yearInputRef}
                testID="dob-year-input"
                accessibilityLabel="Tahun"
                placeholder="YYYY"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                maxLength={4}
                value={value}
                onBlur={onBlur}
                onChangeText={(next) => {
                  const digits = stripNonDigits(next);
                  onChange(digits);
                }}
                onSubmitEditing={() => {
                  void submitForm();
                }}
                editable={!isSubmitting}
                style={[inputBaseStyle, { flex: 1.6 }]}
              />
            )}
          />
        </View>

        {dateError ? (
          <View
            accessibilityRole="alert"
            style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}
          >
            <View style={{ marginTop: 1 }}>
              <WarningCircleIcon size={16} weight="fill" color={colors.danger} />
            </View>
            <AppText variant="footnote" tone="danger" style={{ flex: 1 }}>
              {dateError}
            </AppText>
          </View>
        ) : (
          <AppText variant="footnote" tone="muted">
            Contoh: 14 03 2001
          </AppText>
        )}
      </View>

      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
          <AppText
            variant="footnote"
            style={{ fontFamily: FONTS.bodySemiBold }}
          >
            Jenis kelamin
          </AppText>
          <AppText variant="footnote" tone="muted">
            (opsional)
          </AppText>
        </View>

        <Controller
          control={control}
          name="gender"
          render={({ field: { onChange, value } }) => (
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel="Jenis kelamin"
              style={{
                flexDirection: 'row',
                gap: 4,
                padding: 4,
                borderRadius: RADII.pill,
                backgroundColor: colors.surface2,
              }}
            >
              {GENDER_OPTIONS.map((option) => {
                const isSelected = value === option.value;
                return (
                  <Pressable
                    key={option.value}
                    testID={`gender-option-${option.value.toLowerCase()}`}
                    accessibilityRole="radio"
                    accessibilityLabel={option.label}
                    accessibilityState={{ checked: isSelected }}
                    disabled={isSubmitting}
                    onPress={() => onChange(option.value)}
                    style={{
                      flex: 1,
                      height: 40,
                      borderRadius: RADII.pill,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isSelected ? colors.surface : 'transparent',
                    }}
                  >
                    <AppText
                      variant="footnote"
                      tone={isSelected ? 'default' : 'muted'}
                      style={{ fontFamily: FONTS.bodySemiBold }}
                    >
                      {option.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          )}
        />

        <AppText variant="footnote" tone="muted">
          Hanya untuk menyesuaikan rata-rata harapan hidup dari BPS.
        </AppText>
      </View>
    </AuthScreenLayout>
  );
}
