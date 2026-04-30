'use server';
/**
 * @fileOverview A Genkit flow for suggesting balanced badminton teams based on player skill levels.
 *
 * - suggestBalancedTeams - A function that handles the team suggestion process.
 * - SuggestBalancedTeamsInput - The input type for the suggestBalancedTeams function.
 * - SuggestBalancedTeamsOutput - The return type for the suggestBalancedTeams function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PlayerPerformanceSchema = z.object({
  uid: z.string().describe('The unique ID of the player.'),
  displayName: z.string().describe('The display name of the player.'),
  winRatio:
    z.number()
      .min(0)
      .max(1)
      .describe('The win ratio of the player, a number between 0 and 1.'),
});

const SuggestBalancedTeamsInputSchema = z.object({
  availablePlayers:
    z.array(PlayerPerformanceSchema)
      .min(4)
      .describe(
        'An array of available players for the current session, including their unique ID, display name, and win ratio. Must contain at least 4 players.'
      ),
});
export type SuggestBalancedTeamsInput = z.infer<
  typeof SuggestBalancedTeamsInputSchema
>;

const TeamPlayerSchema = z.object({
  uid: z.string().describe('The unique ID of the player.'),
  displayName: z.string().describe('The display name of the player.'),
});

const SuggestBalancedTeamsOutputSchema = z.object({
  teamA:
    z.array(TeamPlayerSchema)
      .length(2)
      .describe('The first suggested team, consisting of two players.'),
  teamB:
    z.array(TeamPlayerSchema)
      .length(2)
      .describe('The second suggested team, consisting of two players.'),
});
export type SuggestBalancedTeamsOutput = z.infer<
  typeof SuggestBalancedTeamsOutputSchema
>;

export async function suggestBalancedTeams(
  input: SuggestBalancedTeamsInput
): Promise<SuggestBalancedTeamsOutput> {
  return suggestBalancedTeamsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestBalancedTeamsPrompt',
  input: {schema: SuggestBalancedTeamsInputSchema},
  output: {schema: SuggestBalancedTeamsOutputSchema},
  prompt: `You are an expert badminton team balancer. Your task is to form two balanced teams (Team A and Team B) of two players each, from the provided list of available players.\n\nThe goal is to make the teams as balanced as possible based on their win ratios, so that the sum of win ratios for players in Team A is as close as possible to the sum of win ratios for players in Team B.\n\nYou must select exactly four unique players from the 'availablePlayers' list to form the two teams. Ensure each player selected for a team comes directly from the provided 'availablePlayers' list, including their uid and displayName.\n\nAvailable Players:\n{{#each availablePlayers}}\n  - Player Name: {{{displayName}}}, Win Ratio: {{{winRatio}}}, UID: {{{uid}}}\n{{/each}}\n\nBased on these players, suggest the most balanced Team A and Team B.`,
});

const suggestBalancedTeamsFlow = ai.defineFlow(
  {
    name: 'suggestBalancedTeamsFlow',
    inputSchema: SuggestBalancedTeamsInputSchema,
    outputSchema: SuggestBalancedTeamsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to get team suggestions from the AI model.');
    }
    return output;
  }
);
