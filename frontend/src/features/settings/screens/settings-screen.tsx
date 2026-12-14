import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { PlaceholderScreen } from '@/components/ui/placeholder-screen';
import { useSignOut } from '@/features/auth/use-sign-out';

/** Atur tab placeholder: routines and app limits come later, sign-out works now. */
export function SettingsScreen() {
  const signOut = useSignOut();

  return (
    <PlaceholderScreen
      testID="settings-screen"
      title="Atur"
      description="Rutinitas, batas aplikasi, pengingat dan usia target akan diatur di sini."
    >
      <View style={{ marginTop: 16 }}>
        <Button
          testID="settings-signout-button"
          label="Keluar"
          variant="tonal"
          onPress={() => {
            void signOut();
          }}
        />
      </View>
    </PlaceholderScreen>
  );
}
