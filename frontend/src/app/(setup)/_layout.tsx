import { Stack } from 'expo-router';

/** Post-login onboarding stack: Data diri -> Sisa waktu -> Izin -> Batas aplikasi. */
export default function SetupLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="reveal" />
      <Stack.Screen name="permissions" />
      <Stack.Screen name="limits" />
    </Stack>
  );
}
