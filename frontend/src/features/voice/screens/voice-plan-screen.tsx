import { router } from 'expo-router';
import { PlaceholderScreen } from '@/components/ui/placeholder-screen';

/** Rencana suara placeholder until voice planning is built. */
export function VoicePlanScreen() {
  return (
    <PlaceholderScreen
      testID="voice-plan-screen"
      title="Rencana suara"
      description="Ceritakan rencanamu hari ini, Luang yang menyusun aktivitasnya. Segera hadir."
      onBack={() => router.back()}
    />
  );
}
