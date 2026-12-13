import { Linking, PermissionsAndroid, Platform } from 'react-native';
import {
  hasUsageAccess,
  isUsageStatsModuleAvailable,
  openUsageAccessSettings,
} from '@/modules/usage-stats';

/** Identifiers for the three onboarding permissions requested by Luang. */
export type PermissionKind = 'usage' | 'notifications' | 'microphone';

/** UI state of an individual permission card. */
export type PermissionState = 'ask' | 'granted' | 'denied';

/** Outcome of requesting an OS permission; 'pending' waits for return from Android Settings. */
export type PermissionRequestOutcome = PermissionState | 'pending';

/** Checks whether Android Usage Access is currently granted via the native UsageStats module. */
export async function checkUsagePermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return false;
  }
  if (!isUsageStatsModuleAvailable()) {
    return false;
  }
  const granted = await hasUsageAccess();
  return granted;
}

/** Opens Android's Usage Access settings page (falling back to app settings if unavailable). */
export async function openUsagePermissionSettings(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    await Linking.openSettings();
    return true;
  }
  if (isUsageStatsModuleAvailable()) {
    const opened = await openUsageAccessSettings();
    if (opened) {
      return true;
    }
  }
  try {
    await Linking.sendIntent('android.settings.USAGE_ACCESS_SETTINGS');
    return true;
  } catch {
    await Linking.openSettings();
    return false;
  }
}

/** Requests Android Usage Access via Settings or returns granted on non-Android previews. */
export async function requestUsagePermission(): Promise<PermissionRequestOutcome> {
  if (Platform.OS !== 'android') {
    return 'granted';
  }
  const alreadyGranted = await checkUsagePermission();
  if (alreadyGranted) {
    return 'granted';
  }
  const opened = await openUsagePermissionSettings();
  if (!opened) {
    return 'denied';
  }
  return 'pending';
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
): Promise<PermissionRequestOutcome> {
  if (kind === 'usage') {
    const outcome = await requestUsagePermission();
    return outcome;
  }
  if (kind === 'notifications') {
    const status = await requestNotificationsPermission();
    return status;
  }
  const status = await requestMicrophonePermission();
  return status;
}

/** Opens the appropriate system settings screen so the user can enable a denied permission. */
export async function openSystemPermissionSettings(
  kind?: PermissionKind,
): Promise<void> {
  if (kind === 'usage') {
    await openUsagePermissionSettings();
    return;
  }
  await Linking.openSettings();
}
