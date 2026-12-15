import { LAST_TURN_RULE, PLAN_RULES } from '@src/voice/voice.constants.js';
import { buildPlanInstructions } from '@src/voice/voice.prompt.js';
import type { PlanContext } from '@src/voice/voice.types.js';

const context: PlanContext = {
  userName: 'Dimas',
  timeZone: 'Asia/Jakarta',
  // 07:05 on Tuesday in Jakarta
  now: new Date('2026-12-15T00:05:00Z'),
  routines: [
    {
      name: 'Baca buku',
      plannedTime: '21:00',
      daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    },
  ],
  todayActivities: [{ name: 'Rapat tim', plannedTime: null }],
  draft: undefined,
  isLastTurn: false,
};

describe('buildPlanInstructions', () => {
  it('starts with the fixed rules and states the local day and time', () => {
    const instructions = buildPlanInstructions(context);

    expect(instructions.startsWith(PLAN_RULES)).toBe(true);
    expect(instructions).toContain('Name: Dimas');
    expect(instructions).toContain('Today: Selasa, 2026-12-15, now 07:05');
  });

  it('lists the routines and the activities the user already has', () => {
    const instructions = buildPlanInstructions(context);

    expect(instructions).toContain('- Baca buku at 21:00, tiap hari');
    expect(instructions).toContain('- Rapat tim');
  });

  it('says when there is nothing yet', () => {
    const instructions = buildPlanInstructions({
      ...context,
      routines: [],
      todayActivities: [],
    });

    expect(instructions).toContain('(none)');
    expect(instructions).toContain('(no draft yet)');
  });

  it('includes the draft the phone is showing', () => {
    const instructions = buildPlanInstructions({
      ...context,
      draft: [{ name: 'Jalan pagi', plannedMinutes: 30, isPrio: false }],
    });

    expect(instructions).toContain(
      '[{"name":"Jalan pagi","plannedMinutes":30,"isPrio":false}]',
    );
  });

  it('adds the last-turn rule only on the last turn', () => {
    expect(buildPlanInstructions(context)).not.toContain(LAST_TURN_RULE);
    expect(buildPlanInstructions({ ...context, isLastTurn: true })).toContain(
      LAST_TURN_RULE,
    );
  });
});
