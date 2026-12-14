import { router } from 'expo-router';
import { PlaceholderScreen } from '@/components/ui/placeholder-screen';

/** Rekap malam placeholder until the night voice check-in is built. */
export function VoiceRecapScreen() {
  return (
    <PlaceholderScreen
      testID="voice-recap-screen"
      title="Rekap malam"
      description="Ceritakan harimu, Luang yang mencentang aktivitas dan mencatat waktunya. Segera hadir."
      onBack={() => router.back()}
    />
  );
}
