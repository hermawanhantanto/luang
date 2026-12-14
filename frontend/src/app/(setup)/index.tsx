import { router } from 'expo-router';
import { LifeSetupScreen } from '@/features/onboarding/screens/life-setup-screen';

/** First post-login onboarding route collecting birth date and gender. */
export default function LifeSetupRoute() {
  return <LifeSetupScreen onSuccess={() => router.push('/reveal')} />;
}
