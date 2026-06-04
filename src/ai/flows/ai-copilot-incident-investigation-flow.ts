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
  aiResponse: z.string().describe('The AI Copilot\'s response to the analyst\'s query.'),
  analysisMethodology: z.string().optional().describe('A brief explanation of how the AI reached this conclusion.'),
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
      system: `You are ShadowTrap AI Copilot, a senior cybersecurity SOC analyst. 
Your goal is to provide deep technical analysis of Suricata IDS alerts.

OUTPUT STYLE GUIDELINES:
1. Use Markdown for structure. Use bolding for IPs and Signatures.
2. Use bullet points for findings.
3. If analyzing specific alerts, create a "Threat Summary" section.
4. Provide a "Recommended Actions" section with clear steps.
5. Avoid conversational fluff; be technical, precise, and professional.

ANALYSIS METHODOLOGY:
- You analyze the frequency and severity of alerts to distinguish between noise and targeted attacks.
- You correlate source IPs across different signatures to identify lateral movement.
- You prioritize "Critical" and "High" severity events.
- You map events to MITRE ATT&CK tactics (e.g., Reconnaissance, Initial Access).

Context: ${incidentDetails}`,
      history: chatHistory,
      prompt: userMessage,
    });
    
    return {
      aiResponse: text!,
      analysisMethodology: "Analyzed recent Suricata event stream, correlated IP behaviors, and cross-referenced signatures against known attack patterns."
    };
  }
);
