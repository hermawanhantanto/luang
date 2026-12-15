import type { LanguageModelV4StreamPart } from '@ai-sdk/provider';
import { MockLanguageModelV4, convertArrayToReadableStream } from 'ai/test';

/** Token usage every scripted model call reports. */
export const STEP_USAGE = { inputTokens: 120, outputTokens: 30 };

const finish = (unified: 'stop' | 'tool-calls'): LanguageModelV4StreamPart => ({
  type: 'finish',
  finishReason: { unified, raw: undefined },
  usage: {
    inputTokens: {
      total: STEP_USAGE.inputTokens,
      noCache: STEP_USAGE.inputTokens,
      cacheRead: undefined,
      cacheWrite: undefined,
    },
    outputTokens: {
      total: STEP_USAGE.outputTokens,
      text: STEP_USAGE.outputTokens,
      reasoning: undefined,
    },
  },
});

/** One model call that only speaks, streamed in the given pieces. */
export function textStep(...deltas: string[]): LanguageModelV4StreamPart[] {
  const parts: LanguageModelV4StreamPart[] = [
    { type: 'text-start', id: 'text-1' },
    ...deltas.map((delta): LanguageModelV4StreamPart => ({
      type: 'text-delta',
      id: 'text-1',
      delta,
    })),
    { type: 'text-end', id: 'text-1' },
    finish('stop'),
  ];
  return parts;
}

/** One model call that calls a tool, optionally speaking first. */
export function toolStep(
  toolName: string,
  input: object,
  textBefore?: string,
): LanguageModelV4StreamPart[] {
  const parts: LanguageModelV4StreamPart[] = [
    ...(textBefore
      ? textStep(textBefore).filter((part) => part.type !== 'finish')
      : []),
    {
      type: 'tool-call',
      toolCallId: `call-${toolName}`,
      toolName,
      input: JSON.stringify(input),
    },
    finish('tool-calls'),
  ];
  return parts;
}

/** A model that answers its Nth call with the Nth scripted step. */
export function scriptedModel(
  ...steps: LanguageModelV4StreamPart[][]
): MockLanguageModelV4 {
  const model = new MockLanguageModelV4({
    modelId: 'mock-model',
    doStream: steps.map((chunks) => ({
      stream: convertArrayToReadableStream(chunks),
    })),
  });
  return model;
}

/** A model whose every call fails, like a provider outage or a bad API key. */
export function failingModel(error: Error): MockLanguageModelV4 {
  const model = new MockLanguageModelV4({
    modelId: 'mock-model',
    doStream: () => Promise.reject(error),
  });
  return model;
}
