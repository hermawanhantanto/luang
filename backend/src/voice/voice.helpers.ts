import type { LanguageModelUsage, ModelMessage } from 'ai';
import {
  createActivitySchema,
  type CreateActivity,
} from '../activities/activities.schemas.js';
import { normalizeName } from '../common/utils/names.js';
import {
  MAX_USER_TURNS,
  PLAN_TOOLS,
  WEEKDAY_NAMES,
} from './voice.constants.js';
import type {
  Proposal,
  ProposedActivity,
  VoiceMessage,
} from './voice.schemas.js';
import type {
  ProposalReview,
  TurnUsage,
  VoiceEvent,
  VoiceStatus,
} from './voice.types.js';

/** The body `POST /api/activities` would take for a proposed activity. */
export function toCreateActivityInput(activity: ProposedActivity) {
  const input = {
    name: activity.name,
    plannedTime: activity.plannedTime ?? undefined,
    plannedMinutes: activity.plannedMinutes ?? undefined,
    isPrio: activity.isPrio,
    repeatDays: activity.repeatDays?.length ? activity.repeatDays : undefined,
  };
  return input;
}

/**
 * Checks a proposal in code rather than trusting the prompt: activities the
 * user already has are dropped, a missing repeat answer blocks the draft (so
 * the model has to ask), and every activity must pass the same rules as
 * `POST /api/activities`.
 */
export function reviewProposal(
  proposal: Proposal,
  existingNames: string[],
): ProposalReview {
  const existing = new Set(existingNames.map(normalizeName));
  const alreadyPlanned = proposal.activities
    .filter((a) => existing.has(normalizeName(a.name)))
    .map((a) => a.name);
  const seen = new Set<string>();
  const fresh = proposal.activities.filter((a) => {
    const name = normalizeName(a.name);
    if (existing.has(name) || seen.has(name)) return false;
    seen.add(name);
    return true;
  });

  const needsRepeat = fresh.filter((a) => a.repeatDays === null);
  if (needsRepeat.length > 0) {
    return {
      kind: 'needs_repeat',
      needsRepeat: needsRepeat.map((a) => a.name),
      alreadyPlanned,
    };
  }
  if (fresh.length === 0) {
    return { kind: 'nothing_new', alreadyPlanned };
  }

  const activities: CreateActivity[] = [];
  const problems: { name: string; message: string }[] = [];
  for (const proposed of fresh) {
    const result = createActivitySchema.safeParse(
      toCreateActivityInput(proposed),
    );
    if (result.success) {
      activities.push(result.data);
    } else {
      problems.push({
        name: proposed.name,
        message: result.error.issues[0].message,
      });
    }
  }
  if (problems.length > 0) {
    return { kind: 'invalid', problems };
  }

  return {
    kind: 'draft',
    activities,
    skipped: proposal.skipped,
    alreadyPlanned,
  };
}

/**
 * The turn's status after a tool runs. Text alone leaves it as it was, so a
 * turn where the model only spoke ends as `asking`.
 */
export function nextStatus(
  current: VoiceStatus,
  toolName: string,
  output: unknown,
): VoiceStatus {
  if (toolName === PLAN_TOOLS.DECLINE) return 'off_topic';
  if (toolName === PLAN_TOOLS.END) return 'done';
  if (toolName === PLAN_TOOLS.SAVE && isSaved(output)) return 'save';
  if (toolName === PLAN_TOOLS.PROPOSE && isDraft(output)) return 'confirm';
  return current;
}

/** Whether a `proposeActivities` result is a draft the user can confirm. */
export function isDraft(
  output: unknown,
): output is Extract<ProposalReview, { kind: 'draft' }> {
  const draft =
    typeof output === 'object' &&
    output !== null &&
    (output as ProposalReview).kind === 'draft';
  return draft;
}

/** Whether a `saveDraft` result means the phone should save its draft now. */
function isSaved(output: unknown): boolean {
  const saved =
    typeof output === 'object' &&
    output !== null &&
    (output as { saved?: unknown }).saved === true;
  return saved;
}

/** One Server-Sent Event: its name, then its data as one JSON line. */
export function formatSseEvent({ event, data }: VoiceEvent): string {
  const frame = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  return frame;
}

/** The phone's text history as model messages. */
export function toModelMessages(messages: VoiceMessage[]): ModelMessage[] {
  const modelMessages = messages.map(({ role, text }): ModelMessage => ({
    role,
    content: text,
  }));
  return modelMessages;
}

/** Whether this is the last user turn the conversation allows. */
export function isLastUserTurn(messages: VoiceMessage[]): boolean {
  const userTurns = messages.filter((m) => m.role === 'user').length;
  return userTurns >= MAX_USER_TURNS;
}

/** The wall-clock time in `timeZone`, as `HH:MM`. */
export function localClock(timeZone: string, now: Date): string {
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(now);
  return clock;
}

/** Repeat days in words for the prompt: "tiap hari" or "Senin, Rabu". */
export function describeDays(daysOfWeek: number[]): string {
  const words =
    daysOfWeek.length === 7
      ? 'tiap hari'
      : daysOfWeek.map((day) => WEEKDAY_NAMES[day]).join(', ');
  return words;
}

/** Adds one model call's tokens to the turn's total; a provider may leave a count out. */
export function addUsage(total: TurnUsage, step: LanguageModelUsage): void {
  total.inputTokens += step.inputTokens ?? 0;
  total.outputTokens += step.outputTokens ?? 0;
}
