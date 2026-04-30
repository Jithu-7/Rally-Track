import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-optimal-session-schedule-flow.ts';
import '@/ai/flows/suggest-balanced-teams.ts';
import '@/ai/flows/generate-post-match-insights.ts';