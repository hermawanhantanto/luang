import { createAppsSchema } from '@src/apps/apps.schemas.js';

const tiktok = {
  packageName: 'com.zhiliaoapp.musically',
  label: 'TikTok',
  limitMinutes: 30,
};

/** Returns the first validation message, as the API would send it. */
function firstError(input: unknown): string | undefined {
  const result = createAppsSchema.safeParse(input);
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe('createAppsSchema', () => {
  describe('happy path', () => {
    it('accepts a list of apps', () => {
      const instagram = {
        packageName: 'com.instagram.android',
        label: 'Instagram',
        limitMinutes: 45,
      };

      expect(createAppsSchema.parse({ apps: [tiktok, instagram] })).toEqual({
        apps: [tiktok, instagram],
      });
    });

    it('trims the package name and label', () => {
      const [app] = createAppsSchema.parse({
        apps: [{ ...tiktok, packageName: ' com.x.android ', label: ' X ' }],
      }).apps;

      expect(app.packageName).toBe('com.x.android');
      expect(app.label).toBe('X');
    });

    it('drops isActive and other unknown fields', () => {
      const [app] = createAppsSchema.parse({
        apps: [{ ...tiktok, isActive: false, userId: 'someone-else' }],
      }).apps;

      expect(app).toEqual(tiktok);
    });

    it('accepts the limit bounds exactly', () => {
      expect(firstError({ apps: [{ ...tiktok, limitMinutes: 1 }] })).toBe(
        undefined,
      );
      expect(firstError({ apps: [{ ...tiktok, limitMinutes: 1440 }] })).toBe(
        undefined,
      );
    });
  });

  describe('validation path', () => {
    it.each([
      [{}, 'Apps must be a list'],
      [{ apps: 'tiktok' }, 'Apps must be a list'],
      [{ apps: [] }, 'Send at least one app'],
      [
        {
          apps: Array.from({ length: 51 }, (_, i) => ({
            ...tiktok,
            packageName: `com.app${i}.android`,
          })),
        },
        'Send at most 50 apps at once',
      ],
      [{ apps: [tiktok, { ...tiktok }] }, 'Each app can only be sent once'],
    ])('rejects %j', (body, message) => {
      expect(firstError(body)).toBe(message);
    });

    const badPackage = 'Package name must be a valid Android package name';

    it.each([
      ['tiktok', badPackage],
      ['com..tiktok', badPackage],
      ['1com.tiktok', badPackage],
      ['com.tik tok', badPackage],
      ['', badPackage],
      [`com.${'a'.repeat(252)}`, 'Package name must be at most 255 characters'],
    ])('rejects package name %s', (packageName, message) => {
      expect(firstError({ apps: [{ ...tiktok, packageName }] })).toBe(message);
    });

    it.each([
      [{ label: '  ' }, 'Label cannot be empty'],
      [{ label: 'a'.repeat(101) }, 'Label must be at most 100 characters'],
      [{ label: 7 }, 'Label must be a string'],
      [{ limitMinutes: 0 }, 'Limit must be at least 1 minute'],
      [{ limitMinutes: 1441 }, 'Limit must be at most 1440 minutes'],
      [{ limitMinutes: 30.5 }, 'Limit must be a whole number of minutes'],
      [{ limitMinutes: '30' }, 'Limit must be a whole number of minutes'],
    ])('rejects an app with %j', (change, message) => {
      expect(firstError({ apps: [{ ...tiktok, ...change }] })).toBe(message);
    });

    it('rejects an app with a missing field', () => {
      const { label: _label, ...noLabel } = tiktok;

      expect(firstError({ apps: [noLabel] })).toBe('Label must be a string');
    });
  });
});
