import { updateProfileSchema } from '@src/users/users.schemas.js';

/** Returns the first validation message, as the API would send it. */
function firstError(input: unknown): string | undefined {
  const result = updateProfileSchema.safeParse(input);
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe('updateProfileSchema', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-13T05:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('happy path', () => {
    it('accepts name, date of birth and gender together', () => {
      const body = { name: 'Budi', dateOfBirth: '2001-03-14', gender: 'MALE' };

      expect(updateProfileSchema.parse(body)).toEqual(body);
    });

    it('accepts each field on its own', () => {
      expect(updateProfileSchema.parse({ name: 'Budi' })).toEqual({
        name: 'Budi',
      });
      expect(updateProfileSchema.parse({ gender: 'FEMALE' })).toEqual({
        gender: 'FEMALE',
      });
    });

    it('accepts null gender, for users who skip it', () => {
      expect(updateProfileSchema.parse({ gender: null })).toEqual({
        gender: null,
      });
    });

    it('turns an empty or missing body into an empty update', () => {
      expect(updateProfileSchema.parse({})).toEqual({});
      expect(updateProfileSchema.parse(undefined)).toEqual({});
    });

    it('trims the name', () => {
      expect(updateProfileSchema.parse({ name: '  Budi  ' }).name).toBe('Budi');
    });

    it('drops fields that cannot be changed here', () => {
      const parsed = updateProfileSchema.parse({
        name: 'Budi',
        email: 'other@luang.app',
        passwordHash: 'x',
      });

      expect(parsed).toEqual({ name: 'Budi' });
    });

    it('accepts the age limits exactly', () => {
      expect(firstError({ dateOfBirth: '2013-12-13' })).toBeUndefined();
      expect(firstError({ dateOfBirth: '1906-12-13' })).toBeUndefined();
    });
  });

  describe('validation path', () => {
    it.each([
      [{ name: '   ' }, 'Name cannot be empty'],
      [{ name: 'a'.repeat(101) }, 'Name must be at most 100 characters'],
      [{ name: 42 }, 'Name must be a string'],
      [{ name: null }, 'Name must be a string'],
    ])('rejects %j', (body, message) => {
      expect(firstError(body)).toBe(message);
    });

    const badFormat = 'Date of birth must be a valid date in YYYY-MM-DD format';

    it.each([
      ['14/03/2001', badFormat],
      ['2001-02-29', badFormat],
      ['2001-13-01', badFormat],
      ['', badFormat],
      ['2027-01-01', 'Date of birth cannot be in the future'],
      ['2013-12-14', 'You must be at least 13 years old'],
      ['1906-12-12', 'Date of birth must be within the last 120 years'],
    ])('rejects date of birth %s', (dateOfBirth, message) => {
      expect(firstError({ dateOfBirth })).toBe(message);
    });

    it.each(['male', 'OTHER', ''])('rejects gender %s', (gender) => {
      expect(firstError({ gender })).toBe('Gender must be MALE or FEMALE');
    });
  });
});
