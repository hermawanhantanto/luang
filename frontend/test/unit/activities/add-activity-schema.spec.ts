import { ADD_ACTIVITY_DEFAULTS } from '@/features/activities/add-activity.defaults';
import { addActivityFormSchema, type AddActivityFormValues } from '@/features/activities/schemas';

const values = (overrides: Partial<AddActivityFormValues>): AddActivityFormValues => ({
  ...ADD_ACTIVITY_DEFAULTS,
  name: 'Baca 20 halaman',
  ...overrides,
});

function firstError(input: AddActivityFormValues): string | undefined {
  const result = addActivityFormSchema.safeParse(input);
  const message = result.success ? undefined : result.error.issues[0]?.message;
  return message;
}

describe('addActivityFormSchema', () => {
  it('accepts the defaults with a name', () => {
    expect(firstError(values({}))).toBeUndefined();
  });

  it('requires a name and trims it', () => {
    expect(firstError(values({ name: '   ' }))).toBe('Kasih nama dulu, misalnya "Baca 20 halaman".');
    const parsed = addActivityFormSchema.parse(values({ name: '  Lari  ' }));
    expect(parsed.name).toBe('Lari');
  });

  it('caps the name at 100 characters', () => {
    expect(firstError(values({ name: 'a'.repeat(101) }))).toBe('Nama maksimal 100 karakter.');
  });

  it.each([
    ['', '', 'Isi minimal 1 menit.'],
    ['0', '0', 'Isi minimal 1 menit.'],
    ['1', '60', 'Menit maksimal 59. Ubah sisanya jadi jam.'],
    ['24', '1', 'Maksimal 24 jam.'],
    ['25', '', 'Maksimal 24 jam.'],
  ])('rejects custom %s jam %s menit', (customHours, customMinutes, message) => {
    expect(firstError(values({ duration: 'custom', customHours, customMinutes }))).toBe(message);
  });

  it.each([
    ['24', '0'],
    ['1', '30'],
    ['', '45'],
    ['01', '05'],
  ])('accepts custom %s jam %s menit', (customHours, customMinutes) => {
    expect(firstError(values({ duration: 'custom', customHours, customMinutes }))).toBeUndefined();
  });

  it('ignores custom fields when a preset chip is picked', () => {
    expect(firstError(values({ duration: '60', customHours: '99' }))).toBeUndefined();
  });

  it.each(['', '06:45', '00:00', '23:59'])('accepts start time "%s"', (plannedTime) => {
    expect(firstError(values({ plannedTime }))).toBeUndefined();
  });

  it.each(['6:45', '24:00', '12:60', '0645', '06:4'])('rejects start time "%s"', (plannedTime) => {
    expect(firstError(values({ plannedTime }))).toBe('Isi jam dengan format 06:45.');
  });
});
