import { z } from 'zod';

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
