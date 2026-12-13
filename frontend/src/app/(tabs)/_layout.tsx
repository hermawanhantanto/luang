import { Stack } from 'expo-router';

/** Authenticated main shell layout. */
export default function TabsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
