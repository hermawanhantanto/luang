import { createActivitiesBatchSchema } from '@src/activities/activities.schemas.js';
import {
  MAX_MESSAGES,
  MAX_USER_TEXT_LENGTH,
} from '@src/voice/voice.constants.js';
import { voiceTurnSchema } from '@src/voice/voice.schemas.js';

const firstMessage = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0].message;

describe('voiceTurnSchema', () => {
  const user = (text = 'Pagi ini jalan pagi 30 menit') => ({
    role: 'user' as const,
    text,
  });
  const assistant = {
    role: 'assistant' as const,
    text: 'Rutin atau hari ini aja?',
  };

  it('accepts a conversation that alternates and ends with the user', () => {
    const result = voiceTurnSchema.safeParse({
      mode: 'plan',
      messages: [user(), assistant, user('Hari ini aja')],
    });

    expect(result.success).toBe(true);
  });

  it('trims the text', () => {
    const result = voiceTurnSchema.parse({
      mode: 'plan',
      messages: [user('  halo  ')],
    });

    expect(result.messages[0].text).toBe('halo');
  });

  it.each([
    [
      'an unknown mode',
      { mode: 'recap', messages: [user()] },
      'Mode must be plan',
    ],
    [
      'no messages',
      { mode: 'plan', messages: [] },
      'Send at least one message',
    ],
    [
      'a conversation ending with the assistant',
      { mode: 'plan', messages: [user(), assistant] },
      'The last message must be from the user',
    ],
    [
      'two user messages in a row',
      { mode: 'plan', messages: [user(), user()] },
      'Messages must alternate, starting with the user',
    ],
    [
      'an empty message',
      { mode: 'plan', messages: [user('   ')] },
      'Text cannot be empty',
    ],
    [
      'a message that is too long',
      { mode: 'plan', messages: [user('a'.repeat(MAX_USER_TEXT_LENGTH + 1))] },
      `A message can be at most ${MAX_USER_TEXT_LENGTH} characters`,
    ],
    [
      'an unknown role',
      { mode: 'plan', messages: [{ role: 'system', text: 'x' }] },
      'Role must be user or assistant',
    ],
  ])('rejects %s', (_case, body, message) => {
    expect(firstMessage(voiceTurnSchema.safeParse(body))).toBe(message);
  });

  it('rejects more messages than six user turns allow', () => {
    const messages = Array.from({ length: MAX_MESSAGES + 2 }, (_, i) =>
      i % 2 === 0 ? user() : assistant,
    );

    expect(
      firstMessage(voiceTurnSchema.safeParse({ mode: 'plan', messages })),
    ).toBe(`Send at most ${MAX_MESSAGES} messages`);
  });

  it('validates the draft with the activity rules', () => {
    const result = voiceTurnSchema.safeParse({
      mode: 'plan',
      messages: [user('simpan')],
      draft: [{ name: 'Jalan pagi', plannedMinutes: 0 }],
    });

    expect(firstMessage(result)).toBe('Planned minutes must be at least 1');
  });
});

describe('createActivitiesBatchSchema', () => {
  it('accepts a list of activities', () => {
    const result = createActivitiesBatchSchema.safeParse({
      activities: [{ name: 'Jalan pagi', repeatDays: [3, 1] }],
    });

    expect(result.data?.activities[0]).toEqual({
      name: 'Jalan pagi',
      isPrio: false,
      repeatDays: [1, 3],
    });
  });

  it('rejects an empty list and a list over the limit', () => {
    expect(
      firstMessage(createActivitiesBatchSchema.safeParse({ activities: [] })),
    ).toBe('Send at least one activity');
    expect(
      firstMessage(
        createActivitiesBatchSchema.safeParse({
          activities: Array.from({ length: 16 }, () => ({ name: 'x' })),
        }),
      ),
    ).toBe('Send at most 15 activities');
  });
});
