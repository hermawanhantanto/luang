import { router, useLocalSearchParams } from 'expo-router';
import { SignInScreen } from '@/features/auth/screens/sign-in-screen';

/** Thin route wrapper for Masuk ke Luang. */
export default function SignInRoute() {
  const params = useLocalSearchParams<{ email?: string }>();
  const initialEmail = typeof params.email === 'string' ? params.email : '';

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/');
  };

  return (
    <SignInScreen
      key={initialEmail}
      initialEmail={initialEmail}
      onBack={handleBack}
      onStartOver={() => router.replace('/sign-up')}
    />
  );
}
