'use server';
/**
 * @fileOverview An AI agent that suggests optimal session times and locations based on historical attendance.
 *
 * - suggestOptimalSessionSchedule - A function that handles the suggestion process.
 * - SuggestOptimalSessionScheduleInput - The input type for the suggestOptimalSessionSchedule function.
 * - SuggestOptimalSessionScheduleOutput - The return type for the suggestOptimalSessionSchedule function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SessionHistoryEntrySchema = z.object({
  date: z
    .string()
    .describe('The ISO 8601 formatted date and time of the past session.'),
  location: z.string().describe('The location of the past session.'),
  rsvps: z
    .object({
      going: z.number().describe('Number of players who RSVPed \'Going\'.'),
      maybe: z.number().describe('Number of players who RSVPed \'Maybe\'.'),
      notGoing: z
        .number()
        .describe('Number of players who RSVPed \'Not Going\'.'),
    })
    .describe('Summary of RSVP counts for the session.'),
});

const SuggestOptimalSessionScheduleInputSchema = z.object({
  sessions: z
    .array(SessionHistoryEntrySchema)
    .describe(
      'An array of historical session data, including date, location, and RSVP counts.'
    ),
  desiredWeekdays: z
    .array(z.string())
    .optional()
    .describe('Optional: Preferred days of the week for the new session (e.g., ["Monday", "Wednesday"]).'),
  desiredTimeOfDay: z
    .string()
    .optional()
    .describe('Optional: Preferred time of day for the new session (e.g., "evenings", "afternoons").'),
});
export type SuggestOptimalSessionScheduleInput = z.infer<
  typeof SuggestOptimalSessionScheduleInputSchema
>;

const SuggestedSessionSchema = z.object({
  date: z.string().describe('The suggested date for the session (YYYY-MM-DD format).'),
  time: z.string().describe('The suggested time for the session (HH:MM format).'),
  location: z.string().describe('The suggested location for the session.'),
  reasoning: z
    .string()
    .describe('Explanation for why this session time/location is optimal.'),
});

const SuggestOptimalSessionScheduleOutputSchema = z.object({
  suggestions: z
    .array(SuggestedSessionSchema)
    .describe('An array of optimal session schedule suggestions.'),
});
export type SuggestOptimalSessionScheduleOutput = z.infer<
  typeof SuggestOptimalSessionScheduleOutputSchema
>;

export async function suggestOptimalSessionSchedule(
  input: SuggestOptimalSessionScheduleInput
): Promise<SuggestOptimalSessionScheduleOutput> {
  return suggestOptimalSessionScheduleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalSessionSchedulePrompt',
  input: { schema: SuggestOptimalSessionScheduleInputSchema },
  output: { schema: SuggestOptimalSessionScheduleOutputSchema },
  prompt: `You are an expert badminton session organizer. Your goal is to analyze historical session data and suggest optimal times and locations for new sessions to maximize player participation.

Here is the historical session data:
{{#each sessions}}
- Date: {{{date}}}, Location: {{{location}}}, RSVPs: Going: {{{rsvps.going}}}, Maybe: {{{rsvps.maybe}}}, Not Going: {{{rsvps.notGoing}}}
{{/each}}

{{#if desiredWeekdays}}
Consider these preferred days of the week: {{{desiredWeekdays}}}.
{{/if}}

{{#if desiredTimeOfDay}}
Also consider this preferred time of day: {{{desiredTimeOfDay}}}.
{{/if}}

Based on the historical data and any provided preferences, identify patterns that lead to high participation. Suggest 1-3 optimal session times and locations. For each suggestion, provide a brief reasoning.

Focus on dates and times that have historically had the most "Going" RSVPs, and locations that are popular. Ensure the suggested dates are in the near future (within the next 1-2 weeks).

For example, if past sessions on Friday evenings at 'Downtown Courts' consistently had high attendance, suggest a similar pattern for a future date.

Structure your output as a JSON array of suggestions, each including 'date' (YYYY-MM-DD), 'time' (HH:MM), 'location', and 'reasoning'.`,
});

const suggestOptimalSessionScheduleFlow = ai.defineFlow(
  {
    name: 'suggestOptimalSessionScheduleFlow',
    inputSchema: SuggestOptimalSessionScheduleInputSchema,
    outputSchema: SuggestOptimalSessionScheduleOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
