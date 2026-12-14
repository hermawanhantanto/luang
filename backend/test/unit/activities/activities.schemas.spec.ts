import {
  activityIdSchema,
  createActivitySchema,
  updateActivitySchema,
} from '@src/activities/activities.schemas.js';

const baca = { name: 'Baca 20 halaman', plannedMinutes: 30 };

/** Returns the first validation message, as the API would send it. */
function firstError(input: unknown): string | undefined {
  const result = createActivitySchema.safeParse(input);
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe('createActivitySchema', () => {
  describe('happy path', () => {
    it('accepts a name alone and defaults isPrio to false', () => {
      expect(createActivitySchema.parse({ name: 'Baca' })).toEqual({
        name: 'Baca',
        isPrio: false,
      });
    });

    it('accepts every field', () => {
      const input = {
        ...baca,
        plannedTime: '07:00',
        isPrio: true,
        repeatDays: [1, 2, 3, 4, 5],
      };

      expect(createActivitySchema.parse(input)).toEqual(input);
    });

    it('trims the name', () => {
      expect(createActivitySchema.parse({ name: '  Baca  ' }).name).toBe(
        'Baca',
      );
    });

    it('sorts the repeat days', () => {
      expect(
        createActivitySchema.parse({ ...baca, repeatDays: [7, 6] }).repeatDays,
      ).toEqual([6, 7]);
    });

    it('drops unknown fields', () => {
      const parsed = createActivitySchema.parse({
        ...baca,
        userId: 'someone-else',
        status: 'DONE',
      });

      expect(parsed).not.toHaveProperty('userId');
      expect(parsed).not.toHaveProperty('status');
    });
  });

  describe('edge cases', () => {
    it('rejects an empty name', () => {
      expect(firstError({ name: '   ' })).toBe('Name cannot be empty');
    });

    it('rejects a name over 100 characters', () => {
      expect(firstError({ name: 'a'.repeat(101) })).toBe(
        'Name must be at most 100 characters',
      );
    });

    it.each(['7:00', '24:00', '07:00:00', 'pagi'])(
      'rejects planned time %s',
      (plannedTime) => {
        expect(firstError({ ...baca, plannedTime })).toBe(
          'Planned time must be in HH:MM format',
        );
      },
    );

    it.each([
      [0, 'Planned minutes must be at least 1'],
      [1441, 'Planned minutes must be at most 1440'],
      [1.5, 'Planned minutes must be a whole number'],
    ])('rejects %s planned minutes', (plannedMinutes, message) => {
      expect(firstError({ ...baca, plannedMinutes })).toBe(message);
    });

    it('rejects an empty repeat list', () => {
      expect(firstError({ ...baca, repeatDays: [] })).toBe(
        'Pick at least one repeat day',
      );
    });

    it.each([0, 8])('rejects repeat day %s', (day) => {
      expect(firstError({ ...baca, repeatDays: [1, day] })).toBe(
        'Repeat days go from 1 (Monday) to 7 (Sunday)',
      );
    });

    it('rejects a repeat day sent twice', () => {
      expect(firstError({ ...baca, repeatDays: [1, 1] })).toBe(
        'Each repeat day can only be sent once',
      );
    });
  });
});

describe('updateActivitySchema', () => {
  /** Returns the first validation message, as the API would send it. */
  const updateError = (input: unknown) => {
    const result = updateActivitySchema.safeParse(input);
    return result.success ? undefined : result.error.issues[0]?.message;
  };

  it('accepts DONE with the time spent', () => {
    expect(
      updateActivitySchema.parse({ status: 'DONE', actualMinutes: 30 }),
    ).toEqual({ status: 'DONE', actualMinutes: 30 });
  });

  it('accepts PLANNED and drops any time sent with it', () => {
    expect(
      updateActivitySchema.parse({ status: 'PLANNED', actualMinutes: 30 }),
    ).toEqual({ status: 'PLANNED' });
  });

  it('drops the name, plan and star so they cannot be edited', () => {
    expect(
      updateActivitySchema.parse({
        status: 'DONE',
        actualMinutes: 30,
        name: 'Ganti nama',
        plannedTime: '09:00',
        isPrio: false,
      }),
    ).toEqual({ status: 'DONE', actualMinutes: 30 });
  });

  it.each([undefined, 'SKIPPED', 'done'])('rejects status %s', (status) => {
    expect(updateError({ status, actualMinutes: 30 })).toBe(
      'Status must be DONE or PLANNED',
    );
  });

  it.each([
    [undefined, 'Actual minutes must be a whole number'],
    [0, 'Actual minutes must be at least 1'],
    [1441, 'Actual minutes must be at most 1440'],
    [2.5, 'Actual minutes must be a whole number'],
  ])('rejects DONE with %s actual minutes', (actualMinutes, message) => {
    expect(updateError({ status: 'DONE', actualMinutes })).toBe(message);
  });
});

describe('activityIdSchema', () => {
  it('accepts a UUID v7', () => {
    const id = '019b1c3e-7a2b-7c4d-8e5f-0a1b2c3d4e5f';

    expect(activityIdSchema.parse(id)).toBe(id);
  });

  it('rejects anything else', () => {
    expect(activityIdSchema.safeParse('123').success).toBe(false);
  });
});
