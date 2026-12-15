import type { CreateActivity } from '../activities/activities.schemas.js';
import type { VOICE_EVENTS } from './voice.constants.js';

/**
 * How a turn ended, sent last in the `done` event so the phone knows what to
 * do next: listen again, show the draft, save it, retry, or close.
 */
export type VoiceStatus = 'asking' | 'confirm' | 'save' | 'off_topic' | 'done';

/** A draft the user can confirm: every activity is valid and can be saved as is. */
export type VoiceDraft = {
  activities: CreateActivity[];
  skipped: string[];
  alreadyPlanned: string[];
};

/** What `proposeActivities` tells the model about its proposal. */
export type ProposalReview =
  | { kind: 'needs_repeat'; needsRepeat: string[]; alreadyPlanned: string[] }
  | { kind: 'invalid'; problems: { name: string; message: string }[] }
  | { kind: 'nothing_new'; alreadyPlanned: string[] }
  | ({ kind: 'draft' } & VoiceDraft);

/**
 * One event of the `POST /api/voice/turn` stream. A `text` event with
 * `replace` swaps out everything said so far in this turn: the server uses it
 * for the fixed off-topic line, so text the model wrote first is never kept.
 */
export type VoiceEvent =
  | {
      event: typeof VOICE_EVENTS.TEXT;
      data: { delta: string; replace?: boolean };
    }
  | { event: typeof VOICE_EVENTS.DRAFT; data: VoiceDraft }
  | { event: typeof VOICE_EVENTS.DONE; data: { status: VoiceStatus } }
  | { event: typeof VOICE_EVENTS.ERROR; data: { message: string } };

/** An activity or routine the user already has, as the prompt lists it. */
export type KnownActivity = {
  name: string;
  plannedTime: string | null;
  daysOfWeek?: number[];
};

/** Everything the planning prompt is built from. */
export type PlanContext = {
  userName: string;
  timeZone: string;
  now: Date;
  routines: KnownActivity[];
  todayActivities: KnownActivity[];
  draft: CreateActivity[] | undefined;
  isLastTurn: boolean;
};

/** Token counts summed over every model call of one turn. */
export type TurnUsage = { inputTokens: number; outputTokens: number };
