import { tool } from 'ai';
import { z } from 'zod';
import { PLAN_TOOLS } from './voice.constants.js';
import { reviewProposal } from './voice.helpers.js';
import { proposalSchema } from './voice.schemas.js';

/**
 * The tools of a planning turn. None of them writes to the database: the
 * draft is saved only when the phone calls `POST /api/activities/batch`.
 * `existingNames` are the user's routines and today's activities; `hasDraft`
 * says whether the phone is showing a draft that "simpan" can save.
 */
export function createPlanTools(existingNames: string[], hasDraft: boolean) {
  const tools = {
    [PLAN_TOOLS.PROPOSE]: tool({
      description:
        'Propose the full list of new timed activities for today. Answers draft, needs_repeat, invalid or nothing_new.',
      inputSchema: proposalSchema,
      execute: (proposal) => {
        const review = reviewProposal(proposal, existingNames);
        return review;
      },
    }),
    [PLAN_TOOLS.SAVE]: tool({
      description:
        'The user confirmed the current draft and wants it saved. Only call it when a draft exists.',
      inputSchema: z.object({}),
      execute: () =>
        hasDraft
          ? { saved: true }
          : {
              saved: false,
              reason: 'There is no draft yet: propose one first',
            },
    }),
    [PLAN_TOOLS.DECLINE]: tool({
      description:
        'The user asked about something that is not planning their activities in Luang. Write no text.',
      inputSchema: z.object({}),
      execute: () => ({ declined: true }),
    }),
    [PLAN_TOOLS.END]: tool({
      description: 'The user wants to stop planning or cancel.',
      inputSchema: z.object({}),
      execute: () => ({ ended: true }),
    }),
  };
  return tools;
}
