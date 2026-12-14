import { router } from 'expo-router';
import { LimitsSetupScreen } from '@/features/onboarding/screens/limits-setup-screen';

/** Final onboarding route saving selected app limits via POST /api/apps. */
export default function LimitsRoute() {
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/permissions');
  };

  return <LimitsSetupScreen onBack={handleBack} />;
}
