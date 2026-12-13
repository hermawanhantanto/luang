import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { useOnboardingDraftStore } from '@/features/onboarding/draft.store';
import { useToastStore } from '@/lib/toast.store';
import { FONTS } from '@/theme/tokens';
import { AuthScreenLayout } from '../components/auth-screen-layout';
import { SavedBalanceCard } from '../components/saved-balance-card';
import { signUpSchema, type SignUpInput } from '../schemas';
import { mapSignUpError, useSignUpMutation } from '../use-sign-up';

/** Props for the SignUpScreen. */
export type SignUpScreenProps = {
  onBack: () => void;
  onGoToSignIn: (email?: string) => void;
};

/** Account-creation screen integrated with POST /api/sign-up and immediate sign-in. */
export function SignUpScreen({ onBack, onGoToSignIn }: SignUpScreenProps) {
  const awakeHours = useOnboardingDraftStore((state) => state.awakeHours);
  const showToast = useToastStore((state) => state.showToast);
  const signUpMutation = useSignUpMutation();
  const [emailTakenConflict, setEmailTakenConflict] = useState(false);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const [nameValue, emailValue, passwordValue] = useWatch({
    control,
    name: ['name', 'email', 'password'],
  });
  const isReady =
    (nameValue ?? '').trim().length > 0 &&
    (emailValue ?? '').trim().length > 0 &&
    (passwordValue ?? '').length > 0;
  const isSubmitting = signUpMutation.isPending;

  const submitForm = handleSubmit((values) => {
    setEmailTakenConflict(false);
    signUpMutation.mutate(values, {
      onSuccess: (outcome) => {
        if (!outcome.signedIn) {
          showToast('Akun berhasil dibuat. Silakan masuk dengan emailmu.');
          onGoToSignIn(outcome.user.email);
        }
      },
      onError: (error) => {
        const mapped = mapSignUpError(error);
        setEmailTakenConflict(mapped.isEmailTaken);
        setError(mapped.field, { type: 'server', message: mapped.message });
      },
    });
  });

  const emailErrorAction = emailTakenConflict
    ? {
        label: 'Masuk saja',
        testID: 'signup-email-taken-signin-link',
        onPress: () => onGoToSignIn((emailValue ?? '').trim().toLowerCase()),
      }
    : undefined;

  return (
    <AuthScreenLayout
      testID="signup-screen"
      stepTitle="Langkah 2 dari 4"
      onBack={onBack}
      footer={
        <>
          <Button
            testID="signup-submit-button"
            label="Buat akun"
            loadingLabel="Membuat akun..."
            variant={isReady || isSubmitting ? 'primary' : 'tonal'}
            loading={isSubmitting}
            onPress={() => {
              void submitForm();
            }}
          />

          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 8,
            }}
          >
            <AppText variant="footnote" tone="muted" style={{ textAlign: 'center' }}>
              Dengan membuat akun, kamu setuju dengan{' '}
            </AppText>
            <Pressable
              testID="signup-terms-link"
              accessibilityRole="link"
              accessibilityLabel="Ketentuan"
              hitSlop={8}
              onPress={() => showToast('Membuka Ketentuan Layanan')}
            >
              <AppText
                variant="footnote"
                tone="primaryInk"
                style={{ fontFamily: FONTS.bodySemiBold }}
              >
                Ketentuan
              </AppText>
            </Pressable>
            <AppText variant="footnote" tone="muted">
              {' '}dan{' '}
            </AppText>
            <Pressable
              testID="signup-privacy-link"
              accessibilityRole="link"
              accessibilityLabel="Kebijakan Privasi"
              hitSlop={8}
              onPress={() => showToast('Membuka Kebijakan Privasi')}
            >
              <AppText
                variant="footnote"
                tone="primaryInk"
                style={{ fontFamily: FONTS.bodySemiBold }}
              >
                Kebijakan Privasi
              </AppText>
            </Pressable>
            <AppText variant="footnote" tone="muted">
              .
            </AppText>
          </View>
        </>
      }
    >
      <SavedBalanceCard awakeHours={awakeHours} />

      <View style={{ gap: 8 }}>
        <AppText variant="title" accessibilityRole="header">
          Simpan sisa waktumu
        </AppText>
        <AppText variant="body" tone="muted">
          Buat akun supaya rencana, streak, dan riwayatmu aman, walau nanti ganti HP.
        </AppText>
      </View>

      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            inputTestID="signup-name-input"
            label="Nama panggilan"
            placeholder="Dimas"
            helperText="Dipakai untuk sapaan di Beranda."
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.name?.message}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="nickname"
            returnKeyType="next"
            editable={!isSubmitting}
          />
        )}
      />

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            inputTestID="signup-email-input"
            label="Email"
            placeholder="nama@email.com"
            value={value}
            onChangeText={(nextValue) => {
              if (emailTakenConflict) {
                setEmailTakenConflict(false);
              }
              onChange(nextValue);
            }}
            onBlur={onBlur}
            error={errors.email?.message}
            errorAction={emailErrorAction}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            editable={!isSubmitting}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            inputTestID="signup-password-input"
            label="Kata sandi"
            helperText="Minimal 8 karakter, ada huruf besar, angka, dan simbol."
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            isPassword
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={() => {
              void submitForm();
            }}
            editable={!isSubmitting}
          />
        )}
      />
    </AuthScreenLayout>
  );
}
