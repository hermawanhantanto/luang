import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { useToastStore } from '@/lib/toast.store';
import { FONTS } from '@/theme/tokens';
import { AuthBrandMark } from '../components/auth-brand-mark';
import { AuthScreenLayout } from '../components/auth-screen-layout';
import { signInSchema, type SignInInput } from '../schemas';
import { getSignInErrorMessage, useSignInMutation } from '../use-sign-in';

/** Props for the SignInScreen. */
export type SignInScreenProps = {
  initialEmail?: string;
  onBack: () => void;
  onStartOver: () => void;
};

/** Returning-user sign-in screen integrated with POST /api/sign-in and GET /api/me. */
export function SignInScreen({
  initialEmail = '',
  onBack,
  onStartOver,
}: SignInScreenProps) {
  const showToast = useToastStore((state) => state.showToast);
  const signInMutation = useSignInMutation();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: initialEmail,
      password: '',
    },
  });

  const [emailValue, passwordValue] = useWatch({
    control,
    name: ['email', 'password'],
  });
  const isReady = (emailValue ?? '').trim().length > 0 && (passwordValue ?? '').length > 0;
  const isSubmitting = signInMutation.isPending;

  const submitForm = handleSubmit((values) => {
    signInMutation.mutate(values, {
      onError: (error) => {
        const message = getSignInErrorMessage(error);
        setError('password', { type: 'server', message });
      },
    });
  });

  const handleForgotPassword = () => {
    showToast('Atur ulang kata sandi lewat email belum tersedia di v1.');
  };

  return (
    <AuthScreenLayout
      testID="signin-screen"
      onBack={onBack}
      footer={
        <>
          <Button
            testID="signin-submit-button"
            label="Masuk"
            loadingLabel="Masuk..."
            variant={isReady || isSubmitting ? 'primary' : 'tonal'}
            loading={isSubmitting}
            onPress={() => {
              void submitForm();
            }}
          />

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 36,
            }}
          >
            <AppText variant="footnote" tone="muted">
              Belum punya akun?{' '}
            </AppText>
            <Pressable
              testID="signin-start-over-link"
              accessibilityRole="link"
              accessibilityLabel="Mulai dari awal"
              hitSlop={10}
              onPress={onStartOver}
            >
              <AppText
                variant="footnote"
                tone="primaryInk"
                style={{ fontFamily: FONTS.bodySemiBold }}
              >
                Mulai dari awal
              </AppText>
            </Pressable>
          </View>
        </>
      }
    >
      <AuthBrandMark />

      <View style={{ gap: 8 }}>
        <AppText variant="title" accessibilityRole="header">
          Masuk ke Luang
        </AppText>
        <AppText variant="body" tone="muted">
          Rencana, streak, dan riwayatmu sudah menunggu.
        </AppText>
      </View>

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            inputTestID="signin-email-input"
            label="Email"
            placeholder="nama@email.com"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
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
            inputTestID="signin-password-input"
            label="Kata sandi"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            isPassword
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={() => {
              void submitForm();
            }}
            editable={!isSubmitting}
          />
        )}
      />

      <Pressable
        testID="signin-forgot-password-link"
        accessibilityRole="button"
        accessibilityLabel="Lupa kata sandi?"
        hitSlop={8}
        onPress={handleForgotPassword}
        style={{ alignSelf: 'flex-end', marginTop: -4, paddingVertical: 6 }}
      >
        <AppText
          variant="footnote"
          tone="primaryInk"
          style={{ fontFamily: FONTS.bodySemiBold }}
        >
          Lupa kata sandi?
        </AppText>
      </Pressable>
    </AuthScreenLayout>
  );
}
