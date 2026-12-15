import { isoWeekday, toIsoDate, todayIn } from '../common/utils/dates.js';
import type { CreateActivity } from '../activities/activities.schemas.js';
import {
  LAST_TURN_RULE,
  PLAN_RULES,
  WEEKDAY_NAMES,
} from './voice.constants.js';
import { describeDays, localClock } from './voice.helpers.js';
import type { KnownActivity, PlanContext } from './voice.types.js';

/** One line per known activity: its name, time and repeat days. */
function listKnown(activities: KnownActivity[]): string {
  if (activities.length === 0) return '- (none)';
  const lines = activities
    .map((a) => {
      const time = a.plannedTime ? ` at ${a.plannedTime}` : '';
      const days = a.daysOfWeek ? `, ${describeDays(a.daysOfWeek)}` : '';
      return `- ${a.name}${time}${days}`;
    })
    .join('\n');
  return lines;
}

/** The draft the phone is showing, as JSON the model can change and re-propose. */
function describeDraft(draft: CreateActivity[] | undefined): string {
  const text = draft?.length ? JSON.stringify(draft) : '(no draft yet)';
  return text;
}

/**
 * The planning instructions: the fixed rules plus what the model must know
 * about this user right now. Transcripts never go here, only in messages.
 */
export function buildPlanInstructions(context: PlanContext): string {
  const today = todayIn(context.timeZone, context.now);
  const sections = [
    PLAN_RULES,
    `About the user:
- Name: ${context.userName}
- Today: ${WEEKDAY_NAMES[isoWeekday(today)]}, ${toIsoDate(today)}, now ${localClock(context.timeZone, context.now)}`,
    `Routines the user already has:\n${listKnown(context.routines)}`,
    `Activities already planned for today:\n${listKnown(context.todayActivities)}`,
    `Draft the user is looking at:\n${describeDraft(context.draft)}`,
  ];
  if (context.isLastTurn) {
    sections.push(LAST_TURN_RULE);
  }
  const instructions = sections.join('\n\n');
  return instructions;
}
