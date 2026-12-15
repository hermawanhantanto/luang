import { registerAs } from '@nestjs/config';

/**
 * AI provider settings. The model is swapped with `AI_MODEL`; the prices
 * (USD per million tokens) only feed the cost column of `ai_calls`.
 */
export const aiConfig = registerAs('ai', () => ({
  apiKey: process.env.AI_API_KEY!,
  model: process.env.AI_MODEL!,
  inputUsdPerMTok: Number(process.env.AI_INPUT_USD_PER_MTOK ?? 0),
  outputUsdPerMTok: Number(process.env.AI_OUTPUT_USD_PER_MTOK ?? 0),
}));
