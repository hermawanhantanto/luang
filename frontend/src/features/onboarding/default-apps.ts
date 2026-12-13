import {
  GameControllerIcon,
  InstagramLogoIcon,
  ShoppingBagIcon,
  TiktokLogoIcon,
  XLogoIcon,
  YoutubeLogoIcon,
  type Icon,
} from 'phosphor-react-native';

/** One candidate app displayed on the Batas aplikasi onboarding screen. */
export type OnboardingAppCandidate = {
  id: string;
  packageName: string;
  label: string;
  icon?: Icon;
  iconUri?: string | null;
  averageMinutes: number;
  limitMinutes: number;
  enabled: boolean;
};

/**
 * Fallback Indonesian social & entertainment app candidates with valid Android
 * package names when Usage Access is not granted or on non-Android preview builds.
 */
export const DEFAULT_ONBOARDING_APPS: OnboardingAppCandidate[] = [
  {
    id: 'tiktok',
    packageName: 'com.zhiliaoapp.musically',
    label: 'TikTok',
    icon: TiktokLogoIcon,
    averageMinutes: 74,
    limitMinutes: 30,
    enabled: true,
  },
  {
    id: 'instagram',
    packageName: 'com.instagram.android',
    label: 'Instagram',
    icon: InstagramLogoIcon,
    averageMinutes: 63,
    limitMinutes: 45,
    enabled: true,
  },
  {
    id: 'youtube',
    packageName: 'com.google.android.youtube',
    label: 'YouTube',
    icon: YoutubeLogoIcon,
    averageMinutes: 48,
    limitMinutes: 60,
    enabled: true,
  },
  {
    id: 'x',
    packageName: 'com.twitter.android',
    label: 'X',
    icon: XLogoIcon,
    averageMinutes: 21,
    limitMinutes: 15,
    enabled: false,
  },
  {
    id: 'shopee',
    packageName: 'com.shopee.id',
    label: 'Shopee',
    icon: ShoppingBagIcon,
    averageMinutes: 17,
    limitMinutes: 15,
    enabled: false,
  },
  {
    id: 'mlbb',
    packageName: 'com.mobile.legends',
    label: 'Mobile Legends',
    icon: GameControllerIcon,
    averageMinutes: 39,
    limitMinutes: 30,
    enabled: false,
  },
];
