import { signInSchema } from '@/features/auth/schemas';

describe('signInSchema', () => {
  it('trims and lowercases valid email and accepts any non-empty password', () => {
    const parsed = signInSchema.parse({
      email: '  Dimas.Prasetyo@Gmail.COM  ',
      password: 'old-password',
    });

    expect(parsed).toEqual({
      email: 'dimas.prasetyo@gmail.com',
      password: 'old-password',
    });
  });

  it('rejects empty email and invalid email formats', () => {
    const empty = signInSchema.safeParse({ email: '   ', password: 'secret' });
    expect(empty.success).toBe(false);
    if (!empty.success) {
      expect(empty.error.issues[0]?.message).toBe('Isi emailmu dulu.');
    }

    const malformed = signInSchema.safeParse({
      email: 'not-an-email',
      password: 'secret',
    });
    expect(malformed.success).toBe(false);
    if (!malformed.success) {
      expect(malformed.error.issues[0]?.message).toContain('Format email kurang tepat');
    }
  });

  it('rejects an empty password', () => {
    const result = signInSchema.safeParse({
      email: 'dimas@example.com',
      password: '',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Isi kata sandimu dulu.');
    }
  });
});
