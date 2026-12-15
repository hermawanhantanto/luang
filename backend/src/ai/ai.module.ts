import { Module } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { createGoogle } from '@ai-sdk/google';
import { aiConfig } from '../config/ai.config.js';
import { AiCallsRepository } from './ai-calls.repository.js';
import { LANGUAGE_MODEL } from './ai.constants.js';

/**
 * Provides the configured Gemini model under `LANGUAGE_MODEL`, so tests can
 * swap in a mock model, plus the AI call log.
 */
@Module({
  providers: [
    {
      provide: LANGUAGE_MODEL,
      inject: [aiConfig.KEY],
      useFactory: (config: ConfigType<typeof aiConfig>) => {
        const model = createGoogle({ apiKey: config.apiKey })(config.model);
        return model;
      },
    },
    AiCallsRepository,
  ],
  exports: [LANGUAGE_MODEL, AiCallsRepository],
})
export class AiModule {}
