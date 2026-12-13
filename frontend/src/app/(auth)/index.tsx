import { router } from 'expo-router';
import { WelcomeScreen } from '@/features/onboarding/screens/welcome-screen';

/** Entry route rendering the Selamat datang screen. */
export default function WelcomeRoute() {
  return (
    <WelcomeScreen
      onStart={() => router.push('/sign-up')}
      onSignIn={() => router.push('/sign-in')}
    />
  );
}
