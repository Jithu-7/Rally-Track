'use server';
/**
 * @fileOverview A Genkit flow for generating engaging post-match insights for badminton games.
 *
 * - generatePostMatchInsights - A function that handles the generation of match insights.
 * - GeneratePostMatchInsightsInput - The input type for the generatePostMatchInsights function.
 * - GeneratePostMatchInsightsOutput - The return type for the generatePostMatchInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PlayerSchema = z.object({
  uid: z.string().describe('The unique ID of the player.'),
  displayName: z.string().describe('The display name of the player.'),
});

const GeneratePostMatchInsightsInputSchema = z.object({
  matchId: z.string().describe('The unique ID of the match.'),
  teamA: z
    .array(PlayerSchema)
    .min(2)
    .max(2)
    .describe('An array containing the two players of Team A.'),
  teamB: z
    .array(PlayerSchema)
    .min(2)
    .max(2)
    .describe('An array containing the two players of Team B.'),
  scoreA: z.number().int().describe('The final score of Team A.'),
  scoreB: z.number().int().describe('The final score of Team B.'),
  winningTeam: z.enum(['A', 'B']).describe('The identifier of the winning team (A or B).'),
});
export type GeneratePostMatchInsightsInput = z.infer<
  typeof GeneratePostMatchInsightsInputSchema
>;

const GeneratePostMatchInsightsOutputSchema = z.object({
  insights: z.string().describe('A brief, engaging summary and key insights about the match.'),
});
export type GeneratePostMatchInsightsOutput = z.infer<
  typeof GeneratePostMatchInsightsOutputSchema
>;

export async function generatePostMatchInsights(
  input: GeneratePostMatchInsightsInput
): Promise<GeneratePostMatchInsightsOutput> {
  return generatePostMatchInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'postMatchInsightsPrompt',
  input: {schema: GeneratePostMatchInsightsInputSchema},
  output: {schema: GeneratePostMatchInsightsOutputSchema},
  prompt: `You are an enthusiastic and engaging badminton commentator/analyst.

Provide a brief, engaging summary and key insights for the following badminton match, focusing on notable performances, team dynamics, and the outcome. Make it sound exciting and insightful, like a post-game recap.

Match Details:
Match ID: {{{matchId}}}
Team A: {{{teamA.[0].displayName}}} and {{{teamA.[1].displayName}}}
Team B: {{{teamB.[0].displayName}}} and {{{teamB.[1].displayName}}}
Score Team A: {{{scoreA}}}
Score Team B: {{{scoreB}}}
Winning Team: Team {{{winningTeam}}} ({{#if (eq winningTeam 'A')}}Team A{{else}}Team B{{/if}})

Generate a summary of about 2-3 sentences.`,
});

const generatePostMatchInsightsFlow = ai.defineFlow(
  {
    name: 'generatePostMatchInsightsFlow',
    inputSchema: GeneratePostMatchInsightsInputSchema,
    outputSchema: GeneratePostMatchInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
