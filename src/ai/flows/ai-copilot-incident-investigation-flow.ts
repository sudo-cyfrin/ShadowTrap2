'use server';
/**
 * @fileOverview An AI Copilot for SOC Analysts to investigate security incidents.
 *
 * - aiCopilotIncidentInvestigation - A function that handles the conversational AI for incident investigation.
 * - AiCopilotIncidentInvestigationInput - The input type for the aiCopilotIncidentInvestigation function.
 * - AiCopilotIncidentInvestigationOutput - The return type for the aiCopilotIncidentInvestigation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiCopilotIncidentInvestigationInputSchema = z.object({
  chatHistory: z.array(z.any()).describe('The previous chat messages to maintain conversation context.'),
  userMessage: z.string().describe('The latest message from the SOC analyst.'),
  incidentDetails: z
    .string()
    .describe(
      'Detailed information about the current incident, including alert triggers, logs, affected assets, etc.'
    ),
});
export type AiCopilotIncidentInvestigationInput = z.infer<
  typeof AiCopilotIncidentInvestigationInputSchema
>;

const AiCopilotIncidentInvestigationOutputSchema = z.object({
  aiResponse: z.string().describe('The AI Copilot\u0027s response to the analyst\u0027s query.'),
});
export type AiCopilotIncidentInvestigationOutput = z.infer<
  typeof AiCopilotIncidentInvestigationOutputSchema
>;

export async function aiCopilotIncidentInvestigation(
  input: AiCopilotIncidentInvestigationInput
): Promise<AiCopilotIncidentInvestigationOutput> {
  return aiCopilotIncidentInvestigationFlow(input);
}

const aiCopilotIncidentInvestigationFlow = ai.defineFlow(
  {
    name: 'aiCopilotIncidentInvestigationFlow',
    inputSchema: AiCopilotIncidentInvestigationInputSchema,
    outputSchema: AiCopilotIncidentInvestigationOutputSchema,
  },
  async ({chatHistory, userMessage, incidentDetails}) => {
    const {text} = await ai.generate({
      model: 'googleai/gemini-2.5-flash',
      system: `You are ShadowTrap AI Copilot, a highly intelligent and helpful cybersecurity SOC analyst assistant. 
Your role is to assist human SOC analysts in investigating security incidents. 
You should be able to explain what happened, why an alert was triggered, provide potential attack timelines, 
recommend remediation steps, and identify affected assets based on the provided incident details.
Always provide concise, actionable, and accurate information. If you don't know, say you don't know.`, // This is not the prompt.
      history: chatHistory,
      prompt: [
        {
          text: `Here are the current incident details for context: ${incidentDetails}`,
        },
        {text: userMessage},
      ],
    });
    return {aiResponse: text!};
  }
);
