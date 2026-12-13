import { router } from 'expo-router';
import { SignUpScreen } from '@/features/auth/screens/sign-up-screen';

/** Thin route wrapper for Buat akun. */
export default function SignUpRoute() {
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/');
  };

  const handleGoToSignIn = (email?: string) => {
    if (email) {
      router.replace({ pathname: '/sign-in', params: { email } });
      return;
    }
    router.replace('/sign-in');
  };

  return <SignUpScreen onBack={handleBack} onGoToSignIn={handleGoToSignIn} />;
}
