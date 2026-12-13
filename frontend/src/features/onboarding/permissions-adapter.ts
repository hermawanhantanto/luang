import { Linking, PermissionsAndroid, Platform } from 'react-native';

/** Identifiers for the three onboarding permissions requested by Luang. */
export type PermissionKind = 'usage' | 'notifications' | 'microphone';

/** UI state of an individual permission card. */
export type PermissionState = 'ask' | 'granted' | 'denied';

/** Requests Android usage access settings or returns granted on non-Android preview builds. */
export async function requestUsagePermission(): Promise<PermissionState> {
  if (Platform.OS !== 'android') {
    return 'granted';
  }
  try {
    await Linking.sendIntent('android.settings.USAGE_ACCESS_SETTINGS');
    return 'granted';
  } catch {
    await Linking.openSettings();
    return 'denied';
  }
}

/** Requests Android 13+ notification permission (or returns granted on older/web runtimes). */
export async function requestNotificationsPermission(): Promise<PermissionState> {
  if (Platform.OS !== 'android') {
    return 'granted';
  }
  const apiLevel = typeof Platform.Version === 'number' ? Platform.Version : 0;
  if (apiLevel < 33) {
    return 'granted';
  }
  const result = await PermissionsAndroid.request(
    'android.permission.POST_NOTIFICATIONS' as never,
  );
  const status: PermissionState =
    result === PermissionsAndroid.RESULTS.GRANTED ? 'granted' : 'denied';
  return status;
}

/** Requests Android microphone permission for morning planning and night recap voice capture. */
export async function requestMicrophonePermission(): Promise<PermissionState> {
  if (Platform.OS !== 'android') {
    return 'granted';
  }
  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
  );
  const status: PermissionState =
    result === PermissionsAndroid.RESULTS.GRANTED ? 'granted' : 'denied';
  return status;
}

/** Dispatches the OS permission request for the requested permission kind. */
export async function requestPermissionByKind(
  kind: PermissionKind,
): Promise<PermissionState> {
  if (kind === 'usage') {
    const status = await requestUsagePermission();
    return status;
  }
  if (kind === 'notifications') {
    const status = await requestNotificationsPermission();
    return status;
  }
  const status = await requestMicrophonePermission();
  return status;
}

/** Opens the system settings screen so the user can re-enable a denied permission. */
export async function openSystemPermissionSettings(): Promise<void> {
  await Linking.openSettings();
}
