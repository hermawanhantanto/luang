import { z } from 'zod';

const BCRYPT_MAX_BYTES = 72;
const MIN_PASSWORD_LENGTH = 8;

/** Computes the exact UTF-8 byte length of a string without relying on Node Buffer. */
export function getUtf8ByteLength(value: string): number {
  let bytes = 0;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code < 0x80) {
      bytes += 1;
    } else if (code < 0x800) {
      bytes += 2;
    } else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      index += 1;
    } else {
      bytes += 3;
    }
  }
  return bytes;
}

/** Validation schema for POST /api/sign-in matching backend email normalization rules. */
export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Isi emailmu dulu.')
    .toLowerCase()
    .pipe(z.email('Format email kurang tepat. Contoh: nama@email.com')),
  password: z.string().min(1, 'Isi kata sandimu dulu.'),
});

/** Validated form payload for signing in. */
export type SignInInput = z.infer<typeof signInSchema>;

/** Validation schema for POST /api/sign-up matching every backend constraint. */
export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Isi nama panggilanmu dulu.')
    .max(100, 'Nama maksimal 100 karakter.'),
  email: z
    .string()
    .trim()
    .min(1, 'Isi emailmu dulu.')
    .toLowerCase()
    .pipe(z.email('Format email kurang tepat. Contoh: nama@email.com')),
  password: z
    .string()
    .superRefine((value, ctx) => {
      if (value.length === 0) {
        ctx.addIssue({
          code: 'custom',
          message: 'Isi kata sandimu dulu.',
        });
        return;
      }
      if (value.length < MIN_PASSWORD_LENGTH) {
        const missing = MIN_PASSWORD_LENGTH - value.length;
        ctx.addIssue({
          code: 'custom',
          message: `Kurang ${missing} karakter lagi. Minimal ${MIN_PASSWORD_LENGTH} karakter.`,
        });
        return;
      }
      if (!/[A-Z]/.test(value)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Tambahkan minimal 1 huruf besar.',
        });
        return;
      }
      if (!/\d/.test(value)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Tambahkan minimal 1 angka.',
        });
        return;
      }
      if (!/[^A-Za-z0-9]/.test(value)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Tambahkan minimal 1 simbol (mis. !@#$).',
        });
        return;
      }
      if (getUtf8ByteLength(value) > BCRYPT_MAX_BYTES) {
        ctx.addIssue({
          code: 'custom',
          message: `Kata sandi maksimal ${BCRYPT_MAX_BYTES} byte.`,
        });
      }
    }),
});

/** Validated form payload for signing up. */
export type SignUpInput = z.infer<typeof signUpSchema>;
