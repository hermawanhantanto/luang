import { Body, Controller, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { SSE_HEADERS } from './voice.constants.js';
import { formatSseEvent } from './voice.helpers.js';
import { voiceTurnSchema, type VoiceTurn } from './voice.schemas.js';
import { VoiceService } from './voice.service.js';

@Controller('voice')
export class VoiceController {
  constructor(private readonly voice: VoiceService) {}

  /**
   * Streams one conversation turn as Server-Sent Events. `@Res()` takes over
   * the response, so the success envelope does not wrap the events; a bad
   * body or a failure before streaming still answers as JSON.
   */
  @Post('turn')
  async turn(
    @CurrentUser() user: AuthUser,
    @Body({ schema: voiceTurnSchema }) body: VoiceTurn,
    @Res() res: Response,
  ): Promise<void> {
    const disconnected = new AbortController();
    res.on('close', () => {
      if (!res.writableFinished) disconnected.abort();
    });

    const events = await this.voice.startTurn(
      user.id,
      body,
      disconnected.signal,
    );

    res.status(200).set(SSE_HEADERS);
    res.flushHeaders();
    for await (const event of events) {
      if (disconnected.signal.aborted) break;
      res.write(formatSseEvent(event));
    }
    res.end();
  }
}
