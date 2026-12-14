import type { DeviceAppUsage } from '@/modules/usage-stats';
import {
  buildOnboardingCandidates,
  suggestLimitMinutes,
} from '@/features/onboarding/usage-stats-mapper';

describe('usage-stats-mapper', () => {
  describe('suggestLimitMinutes', () => {
    it('suggests ~40% below average rounded to clean 5-minute increments', () => {
      expect(suggestLimitMinutes(74)).toBe(45);
      expect(suggestLimitMinutes(63)).toBe(40);
      expect(suggestLimitMinutes(48)).toBe(30);
    });

    it('clamps suggested limits between 15 and 180 minutes', () => {
      expect(suggestLimitMinutes(10)).toBe(15);
      expect(suggestLimitMinutes(21)).toBe(15);
      expect(suggestLimitMinutes(400)).toBe(180);
    });

    it('uses 30 minutes as default for zero or non-finite usage', () => {
      expect(suggestLimitMinutes(0)).toBe(30);
      expect(suggestLimitMinutes(-5)).toBe(30);
      expect(suggestLimitMinutes(Number.NaN)).toBe(30);
    });
  });

  describe('buildOnboardingCandidates', () => {
    it('sorts by usage descending, pre-enables top 3 used apps, and filters invalid entries', () => {
      const deviceApps: DeviceAppUsage[] = [
        {
          packageName: 'com.shopee.id',
          label: 'Shopee',
          averageMinutes: 17,
          iconUri: 'data:image/png;base64,shopee',
        },
        {
          packageName: 'com.zhiliaoapp.musically',
          label: 'TikTok',
          averageMinutes: 74,
          iconUri: 'data:image/png;base64,tiktok',
        },
        {
          packageName: 'invalid-package',
          label: 'Invalid',
          averageMinutes: 120,
          iconUri: null,
        },
        {
          packageName: 'com.instagram.android',
          label: 'Instagram',
          averageMinutes: 63,
          iconUri: 'data:image/png;base64,ig',
        },
        {
          packageName: 'com.instagram.android',
          label: 'Instagram Duplicate',
          averageMinutes: 99,
          iconUri: null,
        },
        {
          packageName: 'com.google.android.youtube',
          label: 'YouTube',
          averageMinutes: 48,
          iconUri: null,
        },
        {
          packageName: 'com.whatsapp',
          label: 'WhatsApp',
          averageMinutes: 0,
          iconUri: 'data:image/png;base64,wa',
        },
      ];

      const result = buildOnboardingCandidates(deviceApps);

      expect(result.map((app) => app.packageName)).toEqual([
        'com.zhiliaoapp.musically',
        'com.instagram.android',
        'com.google.android.youtube',
        'com.shopee.id',
        'com.whatsapp',
      ]);

      expect(result[0]).toMatchObject({
        id: 'com.zhiliaoapp.musically',
        label: 'TikTok',
        averageMinutes: 74,
        limitMinutes: 45,
        enabled: true,
        iconUri: 'data:image/png;base64,tiktok',
      });
      expect(result[1]?.enabled).toBe(true);
      expect(result[2]?.enabled).toBe(true);
      expect(result[3]?.enabled).toBe(false);
      expect(result[4]).toMatchObject({
        averageMinutes: 0,
        limitMinutes: 30,
        enabled: false,
      });
    });

    it('pre-enables top 3 alphabetically when all installed apps have zero usage', () => {
      const deviceApps: DeviceAppUsage[] = [
        { packageName: 'com.zeta.app', label: 'Zeta', averageMinutes: 0, iconUri: null },
        { packageName: 'com.alpha.app', label: 'Alpha', averageMinutes: 0, iconUri: null },
        { packageName: 'com.gamma.app', label: 'Gamma', averageMinutes: 0, iconUri: null },
        { packageName: 'com.beta.app', label: 'Beta', averageMinutes: 0, iconUri: null },
      ];

      const result = buildOnboardingCandidates(deviceApps);

      expect(result.map((app) => app.label)).toEqual([
        'Alpha',
        'Beta',
        'Gamma',
        'Zeta',
      ]);
      expect(result.map((app) => app.enabled)).toEqual([true, true, true, false]);
    });

    it('returns empty array when no valid Android apps are provided', () => {
      const result = buildOnboardingCandidates([
        { packageName: 'bad', label: 'Bad', averageMinutes: 10, iconUri: null },
        { packageName: 'com.empty.label', label: '   ', averageMinutes: 10, iconUri: null },
      ]);

      expect(result).toEqual([]);
    });
  });
});
