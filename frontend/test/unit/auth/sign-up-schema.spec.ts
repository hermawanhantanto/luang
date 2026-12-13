import { getUtf8ByteLength, signUpSchema } from '@/features/auth/schemas';

describe('signUpSchema', () => {
  it('accepts valid sign-up input and normalizes name and email', () => {
    const parsed = signUpSchema.parse({
      name: '  Dimas  ',
      email: '  Dimas@Example.COM ',
      password: 'Waktuku2026!',
    });

    expect(parsed).toEqual({
      name: 'Dimas',
      email: 'dimas@example.com',
      password: 'Waktuku2026!',
    });
  });

  it('rejects empty or overly long names', () => {
    const empty = signUpSchema.safeParse({
      name: '   ',
      email: 'dimas@example.com',
      password: 'Waktuku2026!',
    });
    expect(empty.success).toBe(false);
    if (!empty.success) {
      expect(empty.error.issues[0]?.message).toBe('Isi nama panggilanmu dulu.');
    }

    const tooLong = signUpSchema.safeParse({
      name: 'a'.repeat(101),
      email: 'dimas@example.com',
      password: 'Waktuku2026!',
    });
    expect(tooLong.success).toBe(false);
    if (!tooLong.success) {
      expect(tooLong.error.issues[0]?.message).toBe('Nama maksimal 100 karakter.');
    }
  });

  it('enforces password length, uppercase, number, symbol, and 72-byte limit', () => {
    const short = signUpSchema.safeParse({
      name: 'Dimas',
      email: 'dimas@example.com',
      password: 'luang',
    });
    expect(short.success).toBe(false);
    if (!short.success) {
      expect(short.error.issues[0]?.message).toBe(
        'Kurang 3 karakter lagi. Minimal 8 karakter.',
      );
    }

    const noUpper = signUpSchema.safeParse({
      name: 'Dimas',
      email: 'dimas@example.com',
      password: 'waktuku2026!',
    });
    expect(noUpper.success).toBe(false);
    if (!noUpper.success) {
      expect(noUpper.error.issues[0]?.message).toContain('huruf besar');
    }

    const noNumber = signUpSchema.safeParse({
      name: 'Dimas',
      email: 'dimas@example.com',
      password: 'WaktukuLuang!',
    });
    expect(noNumber.success).toBe(false);
    if (!noNumber.success) {
      expect(noNumber.error.issues[0]?.message).toContain('angka');
    }

    const noSymbol = signUpSchema.safeParse({
      name: 'Dimas',
      email: 'dimas@example.com',
      password: 'Waktuku2026',
    });
    expect(noSymbol.success).toBe(false);
    if (!noSymbol.success) {
      expect(noSymbol.error.issues[0]?.message).toContain('simbol');
    }

    const overBytes = signUpSchema.safeParse({
      name: 'Dimas',
      email: 'dimas@example.com',
      password: `A1!${'🔥'.repeat(20)}`,
    });
    expect(getUtf8ByteLength(`A1!${'🔥'.repeat(20)}`)).toBeGreaterThan(72);
    expect(overBytes.success).toBe(false);
    if (!overBytes.success) {
      expect(overBytes.error.issues[0]?.message).toContain('72 byte');
    }
  });
});
