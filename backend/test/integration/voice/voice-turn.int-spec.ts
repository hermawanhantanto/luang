import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { MockLanguageModelV4 } from 'ai/test';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { LANGUAGE_MODEL } from '@src/ai/ai.constants.js';
import { AppModule } from '@src/app.module.js';
import { PrismaService } from '@src/prisma/prisma.service.js';
import { PLAN_TOOLS } from '@src/voice/voice.constants.js';
import { createTestApp } from '../../helpers/create-test-app.js';
import { TEST_USER, createUser } from '../../helpers/create-user.js';
import {
  failingModel,
  scriptedModel,
  textStep,
  toolStep,
} from '../../helpers/mock-model.js';
import { resetDatabase } from '../../helpers/reset-database.js';

const firstTurn = {
  mode: 'plan',
  messages: [{ role: 'user', text: 'Pagi ini jalan pagi 30 menit tiap hari' }],
};

/** Parses a Server-Sent Events body into its events, in order. */
function parseEvents(body: string) {
  const events = body
    .trim()
    .split('\n\n')
    .map((frame) => {
      const [eventLine, dataLine] = frame.split('\n');
      return {
        event: eventLine.replace('event: ', ''),
        data: JSON.parse(dataLine.replace('data: ', '')),
      };
    });
  return events;
}

describe('POST /api/voice/turn', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let token: string;
  const model: { current: MockLanguageModelV4 } = {
    current: scriptedModel(textStep('Halo')),
  };

  const post = (body: object, accessToken = token) =>
    request(app.getHttpServer())
      .post('/api/voice/turn')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(body);

  beforeAll(async () => {
    app = await createTestApp(
      Test.createTestingModule({ imports: [AppModule] })
        .overrideProvider(LANGUAGE_MODEL)
        .useFactory({
          factory: () =>
            new Proxy(
              {},
              { get: (_target, key) => Reflect.get(model.current, key) },
            ),
        }),
    );
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
    await createUser(prisma);
    const res = await request(app.getHttpServer())
      .post('/api/sign-in')
      .send({ email: TEST_USER.email, password: TEST_USER.password })
      .expect(200);
    token = res.body.data.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('streams the reply, the draft and the status as Server-Sent Events', async () => {
    model.current = scriptedModel(
      toolStep(PLAN_TOOLS.PROPOSE, {
        activities: [
          {
            name: 'Jalan pagi',
            plannedTime: null,
            plannedMinutes: 30,
            isPrio: false,
            repeatDays: [1, 2, 3, 4, 5, 6, 7],
          },
        ],
        skipped: [],
      }),
      textStep('Oke, aku catat ', '1 aktivitas.'),
    );

    const res = await post(firstTurn).expect(200);

    expect(res.headers['content-type']).toBe(
      'text/event-stream; charset=utf-8',
    );
    expect(res.headers['cache-control']).toBe('no-cache, no-transform');
    expect(parseEvents(res.text)).toEqual([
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
          skipped: [],
          alreadyPlanned: [],
        },
      },
      { event: 'text', data: { delta: 'Oke, aku catat ' } },
      { event: 'text', data: { delta: '1 aktivitas.' } },
      { event: 'done', data: { status: 'confirm' } },
    ]);
  });

  it('saves nothing while talking, and logs the model call', async () => {
    model.current = scriptedModel(textStep('Rutin atau hari ini aja?'));

    await post(firstTurn).expect(200);

    await expect(prisma.activity.count()).resolves.toBe(0);
    await expect(prisma.routine.count()).resolves.toBe(0);
    await expect(prisma.aiCall.findMany()).resolves.toEqual([
      expect.objectContaining({
        feature: 'PLAN',
        model: 'mock-model',
        inputTokens: 120,
        outputTokens: 30,
        success: true,
      }),
    ]);
  });

  it('sends an error event when the model fails', async () => {
    model.current = failingModel(new Error('quota exceeded'));

    const res = await post(firstTurn).expect(200);

    expect(parseEvents(res.text)).toEqual([
      {
        event: 'error',
        data: {
          message: 'Luang lagi nggak bisa jawab. Coba lagi sebentar, ya.',
        },
      },
    ]);
  });

  it('answers a bad body with a JSON 400, not a stream', async () => {
    const res = await post({
      mode: 'plan',
      messages: [{ role: 'assistant', text: 'Halo' }],
    }).expect(400);

    expect(res.body).toEqual({
      status: 'error',
      data: null,
      message: 'messages: Messages must alternate, starting with the user',
    });
  });

  it('answers 401 without a token', async () => {
    await post(firstTurn, 'not-a-token').expect(401);
  });
});
