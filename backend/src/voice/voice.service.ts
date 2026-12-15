import { Inject, Injectable, Logger } from '@nestjs/common';
import { hasToolCall, isStepCount, streamText, type LanguageModel } from 'ai';
import { AiCallsRepository } from '../ai/ai-calls.repository.js';
import { LANGUAGE_MODEL } from '../ai/ai.constants.js';
import { todayIn } from '../common/utils/dates.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  MAX_OUTPUT_TOKENS,
  MAX_STEPS,
  PLAN_TOOLS,
  TURN_TIMEOUT_MS,
  VOICE_EVENTS,
  VOICE_REPLIES,
} from './voice.constants.js';
import {
  addUsage,
  isDraft,
  isLastUserTurn,
  nextStatus,
  toModelMessages,
} from './voice.helpers.js';
import { buildPlanInstructions } from './voice.prompt.js';
import type { VoiceTurn } from './voice.schemas.js';
import { createPlanTools } from './voice.tools.js';
import type {
  PlanContext,
  TurnUsage,
  VoiceEvent,
  VoiceStatus,
} from './voice.types.js';

/** A model instance, never a bare model id string. */
export type VoiceModel = Exclude<LanguageModel, string>;

/**
 * Runs one turn of a voice planning conversation. It stores nothing about
 * the conversation: the phone sends the whole history each turn and saves
 * the confirmed draft itself.
 */
@Injectable()
export class VoiceService {
  private readonly logger = new Logger(VoiceService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(LANGUAGE_MODEL) private readonly model: VoiceModel,
    private readonly aiCalls: AiCallsRepository,
  ) {}

  /**
   * Loads what the model needs to know, then returns the turn's events. A
   * failure while loading throws as usual, before anything is streamed.
   */
  async startTurn(
    userId: string,
    turn: VoiceTurn,
    signal: AbortSignal,
  ): Promise<AsyncGenerator<VoiceEvent>> {
    const context = await this.loadContext(userId, turn);
    const events = this.streamTurn(userId, turn, context, signal);
    return events;
  }

  /**
   * Streams the model's reply as `text` events, a `draft` event when a
   * proposal passes review, and `done` with the status last. Once streaming
   * has started, a failure becomes an `error` event, never a throw.
   */
  private async *streamTurn(
    userId: string,
    turn: VoiceTurn,
    context: PlanContext,
    signal: AbortSignal,
  ): AsyncGenerator<VoiceEvent> {
    const startedAt = Date.now();
    const usage: TurnUsage = { inputTokens: 0, outputTokens: 0 };
    const existingNames = [...context.routines, ...context.todayActivities].map(
      (a) => a.name,
    );
    let status: VoiceStatus = 'asking';
    let spoke = false;
    let success = false;

    try {
      const result = streamText({
        model: this.model,
        instructions: buildPlanInstructions(context),
        messages: toModelMessages(turn.messages),
        tools: createPlanTools(existingNames, Boolean(turn.draft?.length)),
        stopWhen: [isStepCount(MAX_STEPS), hasToolCall(PLAN_TOOLS.DECLINE)],
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        abortSignal: AbortSignal.any([
          signal,
          AbortSignal.timeout(TURN_TIMEOUT_MS),
        ]),
      });

      for await (const part of result.stream) {
        if (part.type === 'text-delta' && part.text) {
          spoke = true;
          yield { event: VOICE_EVENTS.TEXT, data: { delta: part.text } };
        } else if (part.type === 'tool-result') {
          status = nextStatus(status, part.toolName, part.output);
          if (part.toolName === PLAN_TOOLS.DECLINE) {
            spoke = true;
            yield {
              event: VOICE_EVENTS.TEXT,
              data: { delta: VOICE_REPLIES.OFF_TOPIC, replace: true },
            };
          }
          if (part.toolName === PLAN_TOOLS.PROPOSE && isDraft(part.output)) {
            const { activities, skipped, alreadyPlanned } = part.output;
            yield {
              event: VOICE_EVENTS.DRAFT,
              data: { activities, skipped, alreadyPlanned },
            };
          }
        } else if (part.type === 'finish-step') {
          addUsage(usage, part.usage);
        } else if (part.type === 'error') {
          throw part.error;
        } else if (part.type === 'abort') {
          if (!signal.aborted) {
            yield {
              event: VOICE_EVENTS.ERROR,
              data: { message: VOICE_REPLIES.FAILED },
            };
          }
          return;
        }
      }

      if (!spoke) {
        yield {
          event: VOICE_EVENTS.TEXT,
          data: { delta: VOICE_REPLIES.NOT_UNDERSTOOD },
        };
      }
      yield { event: VOICE_EVENTS.DONE, data: { status } };
      success = true;
    } catch (error) {
      this.logger.warn(
        `Voice turn failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      if (!signal.aborted) {
        yield {
          event: VOICE_EVENTS.ERROR,
          data: { message: VOICE_REPLIES.FAILED },
        };
      }
    } finally {
      await this.aiCalls.record({
        userId,
        feature: 'PLAN',
        model: this.model.modelId,
        ...usage,
        latencyMs: Date.now() - startedAt,
        success,
      });
    }
  }

  /** The user's name and clock, their routines, today's activities and the shown draft. */
  private async loadContext(
    userId: string,
    turn: VoiceTurn,
  ): Promise<PlanContext> {
    const now = new Date();
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { name: true, timezone: true },
    });
    const [routines, todayActivities] = await Promise.all([
      this.prisma.routine.findMany({
        where: { userId, isActive: true, deletedAt: null },
        select: { name: true, plannedTime: true, daysOfWeek: true },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.activity.findMany({
        where: {
          userId,
          date: todayIn(user.timezone, now),
          deletedAt: null,
          routineId: null,
        },
        select: { name: true, plannedTime: true },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    const context: PlanContext = {
      userName: user.name,
      timeZone: user.timezone,
      now,
      routines,
      todayActivities,
      draft: turn.draft,
      isLastTurn: isLastUserTurn(turn.messages),
    };
    return context;
  }
}
