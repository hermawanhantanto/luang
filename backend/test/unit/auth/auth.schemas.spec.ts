import {
  refreshTokenSchema,
  signInSchema,
  signUpSchema,
} from '@src/auth/auth.schemas.js';

const valid = {
  name: 'Budi Santoso',
  email: 'budi@luang.app',
  password: 'Rahasia#123',
};

/** Returns the first validation message, as the API would send it. */
function firstError(input: unknown): string | undefined {
  const result = signUpSchema.safeParse(input);
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe('signUpSchema', () => {
  describe('happy path', () => {
    it('accepts a valid name, email and strong password', () => {
      expect(signUpSchema.parse(valid)).toEqual(valid);
    });

    it('trims the name and trims and lowercases the email', () => {
      const parsed = signUpSchema.parse({
        ...valid,
        name: '  Budi  ',
        email: '  Budi@Luang.APP ',
      });
      expect(parsed.name).toBe('Budi');
      expect(parsed.email).toBe('budi@luang.app');
    });
  });

  describe('validation path', () => {
    it.each([
      ['name', 'Name is required'],
      ['email', 'Email is required'],
      ['password', 'Password is required'],
    ])('rejects a missing %s', (field, message) => {
      const input: Record<string, string> = { ...valid };
      delete input[field];
      expect(firstError(input)).toBe(message);
    });

    it.each(['budi', 'budi@', '@luang.app', 'budi@luang', 'budi @luang.app'])(
      'rejects the invalid email %j',
      (email) => {
        expect(firstError({ ...valid, email })).toBe(
          'Email must be a valid email address',
        );
      },
    );

    it.each([
      [
        'shorter than 8 characters',
        'Ra#1abc',
        'Password must be at least 8 characters',
      ],
      [
        'without an uppercase letter',
        'rahasia#123',
        'Password must contain at least one uppercase letter',
      ],
      [
        'without a number',
        'Rahasia#abc',
        'Password must contain at least one number',
      ],
      [
        'without a symbol',
        'Rahasia1234',
        'Password must contain at least one symbol',
      ],
    ])('rejects a password %s', (_case, password, message) => {
      expect(firstError({ ...valid, password })).toBe(message);
    });
  });

  describe('edge cases', () => {
    it('rejects a name made only of spaces', () => {
      expect(firstError({ ...valid, name: '    ' })).toBe('Name is required');
    });

    it('rejects a name longer than 100 characters', () => {
      expect(firstError({ ...valid, name: 'a'.repeat(101) })).toBe(
        'Name must be at most 100 characters',
      );
    });

    it('rejects a name that is not a string', () => {
      expect(firstError({ ...valid, name: 123 })).toBe('Name must be a string');
    });

    it('accepts a password of exactly 8 characters', () => {
      expect(firstError({ ...valid, password: 'Ra#12345' })).toBeUndefined();
    });

    it('accepts a password of exactly 72 bytes', () => {
      const password = 'Aa1#' + 'x'.repeat(68);
      expect(firstError({ ...valid, password })).toBeUndefined();
    });

    it('rejects a password over 72 bytes even when under 72 characters', () => {
      // 4 + 17 emoji × 4 bytes = 72 bytes, one more emoji makes 76
      const password = 'Aa1#' + '😀'.repeat(18);
      expect(password.length).toBeLessThan(72);
      expect(firstError({ ...valid, password })).toBe(
        'Password must be at most 72 bytes',
      );
    });

    it('does not trim the password', () => {
      const parsed = signUpSchema.parse({
        ...valid,
        password: ' Rahasia#123 ',
      });
      expect(parsed.password).toBe(' Rahasia#123 ');
    });

    it('drops unknown fields such as passwordHash', () => {
      const parsed = signUpSchema.parse({ ...valid, passwordHash: 'hacked' });
      expect(parsed).not.toHaveProperty('passwordHash');
    });
  });
});

describe('signInSchema', () => {
  const credentials = { email: 'budi@luang.app', password: 'Rahasia#123' };

  /** Returns the first sign-in validation message. */
  const signInError = (input: unknown) => {
    const result = signInSchema.safeParse(input);
    return result.success ? undefined : result.error.issues[0]?.message;
  };

  describe('happy path', () => {
    it('accepts an email and password and lowercases the email', () => {
      const parsed = signInSchema.parse({
        ...credentials,
        email: ' Budi@Luang.APP ',
      });
      expect(parsed).toEqual(credentials);
    });
  });

  describe('validation path', () => {
    it.each([
      [{ password: 'x' }, 'Email is required'],
      [{ email: 'budi@luang.app' }, 'Password is required'],
      [
        { email: 'budi@luang', password: 'x' },
        'Email must be a valid email address',
      ],
      [{ email: 'budi@luang.app', password: '' }, 'Password is required'],
    ])('rejects %j', (input, message) => {
      expect(signInError(input)).toBe(message);
    });
  });

  describe('edge cases', () => {
    it('accepts a weak password, so old passwords still sign in', () => {
      expect(signInError({ ...credentials, password: 'abc' })).toBeUndefined();
    });
  });
});

describe('refreshTokenSchema', () => {
  it('accepts a refresh token', () => {
    expect(refreshTokenSchema.parse({ refreshToken: 'abc' })).toEqual({
      refreshToken: 'abc',
    });
  });

  it.each([
    [{}, 'Refresh token is required'],
    [{ refreshToken: '' }, 'Refresh token is required'],
    [{ refreshToken: 123 }, 'Refresh token must be a string'],
  ])('rejects %j', (input, message) => {
    const result = refreshTokenSchema.safeParse(input);
    expect(result.error?.issues[0]?.message).toBe(message);
  });
});
