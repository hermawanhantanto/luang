import { TOKENS_PER_PRICE_UNIT } from './ai.constants.js';

/** Prices of the configured model in USD per million tokens. */
export type ModelPrices = {
  inputUsdPerMTok: number;
  outputUsdPerMTok: number;
};

/** Cost of one call in USD, rounded to the 6 decimals `ai_calls.cost_usd` stores. */
export function callCostUsd(
  inputTokens: number,
  outputTokens: number,
  prices: ModelPrices,
): number {
  const raw =
    (inputTokens * prices.inputUsdPerMTok +
      outputTokens * prices.outputUsdPerMTok) /
    TOKENS_PER_PRICE_UNIT;
  const cost = Math.round(raw * 1e6) / 1e6;
  return cost;
}
