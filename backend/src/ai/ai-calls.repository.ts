import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { aiConfig } from '../config/ai.config.js';
import type { AiFeature } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { callCostUsd } from './ai.helpers.js';

/** One finished model call, as `ai_calls` stores it. */
export type AiCallRecord = {
  userId: string;
  feature: AiFeature;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  success: boolean;
};

/** Logs every model call (model, tokens, cost, latency) to compare models later. */
@Injectable()
export class AiCallsRepository {
  private readonly logger = new Logger(AiCallsRepository.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(aiConfig.KEY) private readonly config: ConfigType<typeof aiConfig>,
  ) {}

  /** Never throws: a failed log must not break the answer the user is getting. */
  async record(call: AiCallRecord): Promise<void> {
    try {
      await this.prisma.aiCall.create({
        data: {
          ...call,
          costUsd: callCostUsd(
            call.inputTokens,
            call.outputTokens,
            this.config,
          ),
        },
      });
    } catch (error) {
      this.logger.warn(
        `Could not log AI call: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
