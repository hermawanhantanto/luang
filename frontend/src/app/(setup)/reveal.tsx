import { router } from 'expo-router';
import { RevealScreen } from '@/features/onboarding/screens/reveal-screen';

/** Second onboarding route displaying the user's remaining awake hours and year grid. */
export default function RevealRoute() {
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/');
  };

  return (
    <RevealScreen
      onBack={handleBack}
      onContinue={() => router.push('/permissions')}
    />
  );
}
