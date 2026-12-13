import { router } from 'expo-router';
import { PermissionsScreen } from '@/features/onboarding/screens/permissions-screen';

/** Third onboarding route asking for usage access, notifications, and microphone. */
export default function PermissionsRoute() {
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/reveal');
  };

  return (
    <PermissionsScreen
      onBack={handleBack}
      onContinue={() => router.push('/limits')}
    />
  );
}
