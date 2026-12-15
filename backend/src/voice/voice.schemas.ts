import { z } from 'zod';
import {
  FIRST_WEEKDAY,
  LAST_WEEKDAY,
  MAX_BATCH_ACTIVITIES,
} from '../activities/activities.constants.js';
import { createActivitySchema } from '../activities/activities.schemas.js';
import {
  MAX_ASSISTANT_TEXT_LENGTH,
  MAX_MESSAGES,
  MAX_SKIPPED_ITEMS,
  MAX_USER_TEXT_LENGTH,
} from './voice.constants.js';

const userMessageSchema = z.object({
  role: z.literal('user'),
  text: z
    .string('Text must be a string')
    .trim()
    .min(1, 'Text cannot be empty')
    .max(
      MAX_USER_TEXT_LENGTH,
      `A message can be at most ${MAX_USER_TEXT_LENGTH} characters`,
    ),
});

const assistantMessageSchema = z.object({
  role: z.literal('assistant'),
  text: z
    .string('Text must be a string')
    .trim()
    .min(1, 'Text cannot be empty')
    .max(
      MAX_ASSISTANT_TEXT_LENGTH,
      `A reply can be at most ${MAX_ASSISTANT_TEXT_LENGTH} characters`,
    ),
});

/** One turn of the conversation, as the phone keeps it: text only, never tool results. */
export const voiceMessageSchema = z.discriminatedUnion(
  'role',
  [userMessageSchema, assistantMessageSchema],
  'Role must be user or assistant',
);

export type VoiceMessage = z.infer<typeof voiceMessageSchema>;

/**
 * Body of `POST /api/voice/turn`. The phone sends the whole conversation each
 * turn, user and assistant alternating and ending with the user, plus the
 * draft it is showing, so a spoken change or "simpan" can act on it.
 */
export const voiceTurnSchema = z.object({
  mode: z.literal('plan', 'Mode must be plan'),
  messages: z
    .array(voiceMessageSchema, 'Messages must be a list')
    .min(1, 'Send at least one message')
    .max(MAX_MESSAGES, `Send at most ${MAX_MESSAGES} messages`)
    .refine(
      (messages) =>
        messages.every(
          (message, i) => message.role === (i % 2 === 0 ? 'user' : 'assistant'),
        ),
      'Messages must alternate, starting with the user',
    )
    .refine(
      (messages) => messages.at(-1)?.role === 'user',
      'The last message must be from the user',
    ),
  draft: z
    .array(createActivitySchema, 'Draft must be a list')
    .max(
      MAX_BATCH_ACTIVITIES,
      `A draft has at most ${MAX_BATCH_ACTIVITIES} activities`,
    )
    .optional(),
});

export type VoiceTurn = z.infer<typeof voiceTurnSchema>;

/**
 * Input of the `proposeActivities` tool, as the model fills it. Every field
 * is required (nullable instead of optional) so the model says explicitly
 * what it didn't hear. The rules of a real activity are checked afterwards
 * with `createActivitySchema`, so a bad value becomes feedback, not a crash.
 */
export const proposalSchema = z.object({
  activities: z
    .array(
      z.object({
        name: z
          .string()
          .describe('Short activity name in Indonesian, e.g. "Jalan pagi"'),
        plannedTime: z
          .string()
          .nullable()
          .describe(
            'Start time as 24-hour HH:MM, e.g. "09:00", or null when no clock time was said',
          ),
        plannedMinutes: z
          .number()
          .int()
          .nullable()
          .describe(
            'Planned duration in minutes, or null when no duration was said. "9 sampai 12" is 180',
          ),
        isPrio: z
          .boolean()
          .describe(
            'True only when the user says it is important or a priority',
          ),
        repeatDays: z
          .array(z.number().int().min(FIRST_WEEKDAY).max(LAST_WEEKDAY))
          .nullable()
          .describe(
            'ISO weekdays it repeats on (1 Monday ... 7 Sunday); [] when the user said it is only for today; null when the user has not said',
          ),
      }),
    )
    .max(MAX_BATCH_ACTIVITIES)
    .describe('Every new timed activity for today, the full list each time'),
  skipped: z
    .array(z.string())
    .max(MAX_SKIPPED_ITEMS)
    .describe(
      'Things the user mentioned that are not timed activities, e.g. "Bayar listrik"',
    ),
});

export type Proposal = z.infer<typeof proposalSchema>;

export type ProposedActivity = Proposal['activities'][number];
