import { Test } from '@nestjs/testing';
import type { MockLanguageModelV4 } from 'ai/test';
import { AiCallsRepository } from '@src/ai/ai-calls.repository.js';
import { LANGUAGE_MODEL } from '@src/ai/ai.constants.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { PLAN_TOOLS, VOICE_REPLIES } from '@src/voice/voice.constants.js';
import type { VoiceTurn } from '@src/voice/voice.schemas.js';
import { VoiceService } from '@src/voice/voice.service.js';
import type { VoiceEvent } from '@src/voice/voice.types.js';
import {
  STEP_USAGE,
  failingModel,
  scriptedModel,
  textStep,
  toolStep,
} from '../../helpers/mock-model.js';

const walk = {
  name: 'Jalan pagi',
  plannedTime: null,
  plannedMinutes: 30,
  isPrio: false,
  repeatDays: [1, 2, 3, 4, 5, 6, 7],
};
const turn: VoiceTurn = {
  mode: 'plan',
  messages: [{ role: 'user', text: 'Pagi ini jalan pagi 30 menit' }],
};

async function collect(events: AsyncGenerator<VoiceEvent>) {
  const all: VoiceEvent[] = [];
  for await (const event of events) all.push(event);
  return all;
}

describe('VoiceService', () => {
  const prisma = {
    user: { findUniqueOrThrow: vi.fn() },
    routine: { findMany: vi.fn() },
    activity: { findMany: vi.fn() },
  };
  const aiCalls = { record: vi.fn() };

  async function run(
    model: MockLanguageModelV4,
    body: VoiceTurn = turn,
    signal = new AbortController().signal,
  ) {
    const moduleRef = await Test.createTestingModule({
      providers: [
        VoiceService,
        { provide: PrismaService, useValue: prisma },
        { provide: AiCallsRepository, useValue: aiCalls },
        { provide: LANGUAGE_MODEL, useValue: model },
      ],
    }).compile();
    const service = moduleRef.get(VoiceService);
    const events = await collect(
      await service.startTurn('user-1', body, signal),
    );
    return events;
  }

  beforeEach(() => {
    vi.resetAllMocks();
    prisma.user.findUniqueOrThrow.mockResolvedValue({
      name: 'Dimas',
      timezone: 'Asia/Jakarta',
    });
    prisma.routine.findMany.mockResolvedValue([
      {
        name: 'Baca buku',
        plannedTime: '21:00',
        daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
      },
    ]);
    prisma.activity.findMany.mockResolvedValue([]);
  });

  it('asks about the repeat when the model proposes one it did not hear', async () => {
    const events = await run(
      scriptedModel(
        toolStep(PLAN_TOOLS.PROPOSE, {
          activities: [{ ...walk, repeatDays: null }],
          skipped: [],
        }),
        textStep('Jalan pagi ini ', 'rutin atau hari ini aja?'),
      ),
    );

    expect(events).toEqual([
      { event: 'text', data: { delta: 'Jalan pagi ini ' } },
      { event: 'text', data: { delta: 'rutin atau hari ini aja?' } },
      { event: 'done', data: { status: 'asking' } },
    ]);
  });

  it('streams the draft and ends with confirm when the proposal is complete', async () => {
    const events = await run(
      scriptedModel(
        toolStep(PLAN_TOOLS.PROPOSE, {
          activities: [walk],
          skipped: ['Bayar listrik'],
        }),
        textStep('Oke, aku catat 1 aktivitas.'),
      ),
    );

    expect(events).toEqual([
      {
        event: 'draft',
        data: {
          activities: [
            {
              name: 'Jalan pagi',
              plannedMinutes: 30,
              isPrio: false,
              repeatDays: [1, 2, 3, 4, 5, 6, 7],
            },
          ],
          skipped: ['Bayar listrik'],
          alreadyPlanned: [],
        },
      },
      { event: 'text', data: { delta: 'Oke, aku catat 1 aktivitas.' } },
      { event: 'done', data: { status: 'confirm' } },
    ]);
  });

  it('replaces anything the model said with the fixed line when it declines', async () => {
    const model = scriptedModel(
      toolStep(PLAN_TOOLS.DECLINE, {}, 'Presiden Indonesia adalah'),
      textStep('this step must never run'),
    );

    const events = await run(model);

    expect(events).toEqual([
      { event: 'text', data: { delta: 'Presiden Indonesia adalah' } },
      {
        event: 'text',
        data: { delta: VOICE_REPLIES.OFF_TOPIC, replace: true },
      },
      { event: 'done', data: { status: 'off_topic' } },
    ]);
    expect(model.doStreamCalls).toHaveLength(1);
  });

  it('tells the phone to save when the user confirms a shown draft', async () => {
    const events = await run(
      scriptedModel(toolStep(PLAN_TOOLS.SAVE, {}), textStep('Sip, tersimpan.')),
      {
        mode: 'plan',
        messages: [{ role: 'user', text: 'simpan' }],
        draft: [{ name: 'Jalan pagi', isPrio: false }],
      },
    );

    expect(events.at(-1)).toEqual({ event: 'done', data: { status: 'save' } });
  });

  it('does not save when there is no draft to save', async () => {
    const events = await run(
      scriptedModel(toolStep(PLAN_TOOLS.SAVE, {}), textStep('Belum ada draf.')),
    );

    expect(events.at(-1)).toEqual({
      event: 'done',
      data: { status: 'asking' },
    });
  });

  it('ends with done when the user stops', async () => {
    const events = await run(
      scriptedModel(
        toolStep(PLAN_TOOLS.END, {}),
        textStep('Oke, sampai nanti.'),
      ),
    );

    expect(events.at(-1)).toEqual({ event: 'done', data: { status: 'done' } });
  });

  it('speaks a fallback line when the model says nothing', async () => {
    const events = await run(scriptedModel(textStep()));

    expect(events).toEqual([
      { event: 'text', data: { delta: VOICE_REPLIES.NOT_UNDERSTOOD } },
      { event: 'done', data: { status: 'asking' } },
    ]);
  });

  it('ends with an error event, not a throw, when the model fails', async () => {
    const events = await run(failingModel(new Error('quota exceeded')));

    expect(events).toEqual([
      { event: 'error', data: { message: VOICE_REPLIES.FAILED } },
    ]);
    expect(aiCalls.record).toHaveBeenCalledWith(
      expect.objectContaining({ success: false }),
    );
  });

  it('sends nothing more after the phone hung up', async () => {
    const hungUp = new AbortController();
    hungUp.abort();

    const events = await run(
      scriptedModel(textStep('Halo')),
      turn,
      hungUp.signal,
    );

    expect(events).toEqual([]);
  });

  it('logs the call with the tokens of every step', async () => {
    await run(
      scriptedModel(
        toolStep(PLAN_TOOLS.PROPOSE, { activities: [walk], skipped: [] }),
        textStep('Oke.'),
      ),
    );

    expect(aiCalls.record).toHaveBeenCalledWith({
      userId: 'user-1',
      feature: 'PLAN',
      model: 'mock-model',
      inputTokens: STEP_USAGE.inputTokens * 2,
      outputTokens: STEP_USAGE.outputTokens * 2,
      latencyMs: expect.any(Number),
      success: true,
    });
  });

  it('gives the model the user context and the routine it must not re-ask', async () => {
    const model = scriptedModel(textStep('Oke.'));

    await run(model);

    const [system] = model.doStreamCalls[0].prompt;
    expect(system.role).toBe('system');
    expect(JSON.stringify(system.content)).toContain(
      'Baca buku at 21:00, tiap hari',
    );
    expect(prisma.activity.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ userId: 'user-1', routineId: null }),
      }),
    );
  });

  it('throws before streaming when the user cannot be loaded', async () => {
    prisma.user.findUniqueOrThrow.mockRejectedValue(new Error('not found'));

    await expect(run(scriptedModel(textStep('Halo')))).rejects.toThrow(
      'not found',
    );
  });
});
