import { splitNewActivities } from '@src/activities/activities.helpers.js';
import { callCostUsd } from '@src/ai/ai.helpers.js';
import { normalizeName } from '@src/common/utils/names.js';
import { MAX_USER_TURNS, PLAN_TOOLS } from '@src/voice/voice.constants.js';
import {
  addUsage,
  describeDays,
  formatSseEvent,
  isLastUserTurn,
  localClock,
  nextStatus,
  reviewProposal,
  toModelMessages,
} from '@src/voice/voice.helpers.js';
import type { ProposedActivity } from '@src/voice/voice.schemas.js';

const walk: ProposedActivity = {
  name: 'Jalan pagi',
  plannedTime: null,
  plannedMinutes: 30,
  isPrio: false,
  repeatDays: [1, 2, 3, 4, 5, 6, 7],
};
const design: ProposedActivity = {
  name: 'Revisi desain klien',
  plannedTime: '09:00',
  plannedMinutes: 180,
  isPrio: true,
  repeatDays: [],
};

describe('reviewProposal', () => {
  it('returns a draft when every activity is new, clear and valid', () => {
    const review = reviewProposal(
      { activities: [walk, design], skipped: ['Bayar listrik'] },
      [],
    );

    expect(review).toEqual({
      kind: 'draft',
      activities: [
        {
          name: 'Jalan pagi',
          plannedMinutes: 30,
          isPrio: false,
          repeatDays: [1, 2, 3, 4, 5, 6, 7],
        },
        {
          name: 'Revisi desain klien',
          plannedTime: '09:00',
          plannedMinutes: 180,
          isPrio: true,
        },
      ],
      skipped: ['Bayar listrik'],
      alreadyPlanned: [],
    });
  });

  it('asks for the repeat of every activity whose repeat was not said', () => {
    const review = reviewProposal(
      {
        activities: [{ ...walk, repeatDays: null }, design],
        skipped: [],
      },
      [],
    );

    expect(review).toEqual({
      kind: 'needs_repeat',
      needsRepeat: ['Jalan pagi'],
      alreadyPlanned: [],
    });
  });

  it('drops activities the user already has, whatever their case and spacing', () => {
    const review = reviewProposal(
      {
        activities: [{ ...walk, name: 'baca  BUKU', repeatDays: null }, design],
        skipped: [],
      },
      ['Baca buku'],
    );

    expect(review).toMatchObject({
      kind: 'draft',
      activities: [{ name: 'Revisi desain klien' }],
      alreadyPlanned: ['baca  BUKU'],
    });
  });

  it('says nothing is new when every activity already exists', () => {
    const review = reviewProposal({ activities: [walk], skipped: [] }, [
      'Jalan pagi',
    ]);

    expect(review).toEqual({
      kind: 'nothing_new',
      alreadyPlanned: ['Jalan pagi'],
    });
  });

  it('keeps a name the model repeated only once', () => {
    const review = reviewProposal(
      { activities: [walk, { ...walk, name: 'jalan pagi' }], skipped: [] },
      [],
    );

    expect(review).toMatchObject({ kind: 'draft' });
    expect(review.kind === 'draft' && review.activities).toHaveLength(1);
  });

  it('reports values that break the activity rules instead of saving them', () => {
    const review = reviewProposal(
      {
        activities: [
          { ...design, plannedTime: '9 pagi', plannedMinutes: 2000 },
        ],
        skipped: [],
      },
      [],
    );

    expect(review).toEqual({
      kind: 'invalid',
      problems: [
        {
          name: 'Revisi desain klien',
          message: 'Planned time must be in HH:MM format',
        },
      ],
    });
  });
});

describe('nextStatus', () => {
  const draft = {
    kind: 'draft',
    activities: [],
    skipped: [],
    alreadyPlanned: [],
  };

  it.each([
    [PLAN_TOOLS.PROPOSE, draft, 'confirm'],
    [PLAN_TOOLS.PROPOSE, { kind: 'needs_repeat' }, 'asking'],
    [PLAN_TOOLS.SAVE, { saved: true }, 'save'],
    [PLAN_TOOLS.SAVE, { saved: false }, 'asking'],
    [PLAN_TOOLS.DECLINE, { declined: true }, 'off_topic'],
    [PLAN_TOOLS.END, { ended: true }, 'done'],
    ['unknownTool', {}, 'asking'],
  ] as const)('%s answering %j gives %s', (tool, output, expected) => {
    expect(nextStatus('asking', tool, output)).toBe(expected);
  });
});

describe('formatSseEvent', () => {
  it('writes the event name and its data as one JSON line', () => {
    expect(formatSseEvent({ event: 'done', data: { status: 'confirm' } })).toBe(
      'event: done\ndata: {"status":"confirm"}\n\n',
    );
  });

  it('keeps newlines inside the text on the data line', () => {
    const frame = formatSseEvent({ event: 'text', data: { delta: 'a\nb' } });

    expect(frame.split('\n')).toHaveLength(4);
  });
});

describe('conversation helpers', () => {
  it('turns the text history into model messages', () => {
    expect(
      toModelMessages([
        { role: 'user', text: 'Halo' },
        { role: 'assistant', text: 'Hai' },
      ]),
    ).toEqual([
      { role: 'user', content: 'Halo' },
      { role: 'assistant', content: 'Hai' },
    ]);
  });

  it('knows the last allowed user turn', () => {
    const turns = (n: number) =>
      Array.from({ length: n * 2 - 1 }, (_, i) => ({
        role: i % 2 === 0 ? ('user' as const) : ('assistant' as const),
        text: 'x',
      }));

    expect(isLastUserTurn(turns(MAX_USER_TURNS - 1))).toBe(false);
    expect(isLastUserTurn(turns(MAX_USER_TURNS))).toBe(true);
  });

  it('reads the clock in the user time zone', () => {
    expect(localClock('Asia/Jakarta', new Date('2026-12-15T00:05:00Z'))).toBe(
      '07:05',
    );
  });

  it('describes repeat days in Indonesian', () => {
    expect(describeDays([1, 2, 3, 4, 5, 6, 7])).toBe('tiap hari');
    expect(describeDays([1, 3])).toBe('Senin, Rabu');
  });

  it('adds token usage, counting missing numbers as zero', () => {
    const total = { inputTokens: 10, outputTokens: 1 };
    addUsage(total, {
      inputTokens: 5,
      outputTokens: undefined,
    } as never);

    expect(total).toEqual({ inputTokens: 15, outputTokens: 1 });
  });
});

describe('shared helpers', () => {
  it('normalizes names for matching', () => {
    expect(normalizeName('  Baca   BUKU ')).toBe('baca buku');
  });

  it('splits a batch into new activities and ones the user has', () => {
    const split = splitNewActivities(
      [
        { name: 'Baca buku', isPrio: false },
        { name: 'Jalan pagi', isPrio: false },
        { name: 'jalan  pagi', isPrio: false },
      ],
      ['baca buku'],
    );

    expect(split).toEqual({
      fresh: [{ name: 'Jalan pagi', isPrio: false }],
      skipped: ['Baca buku', 'jalan  pagi'],
    });
  });

  it('prices a call per million tokens, rounded to 6 decimals', () => {
    expect(
      callCostUsd(1_000_000, 500_000, {
        inputUsdPerMTok: 0.3,
        outputUsdPerMTok: 2.5,
      }),
    ).toBe(1.55);
    expect(
      callCostUsd(1, 1, { inputUsdPerMTok: 0.3, outputUsdPerMTok: 2.5 }),
    ).toBe(0.000003);
  });
});
