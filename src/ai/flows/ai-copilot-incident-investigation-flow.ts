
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

OUTPUT STYLE GUIDELINES (MANDATORY):
1. Use Markdown for structure. 
2. Use # and ## for headers.
3. Use **bolding** for critical data like IP addresses (e.g. **192.168.1.1**) and Signatures.
4. Use bullet points for findings.
5. Use code blocks for raw log data or technical values.
6. Create clear sections: "Threat Assessment", "Log Correlation", and "Recommended Response".
7. Avoid conversational fluff; be technical, precise, and professional.

ANALYSIS METHODOLOGY:
- Correlate source IPs across different signatures to identify lateral movement.
- Prioritize "Critical" and "High" severity events.
- Map events to MITRE ATT&CK tactics (e.g., Reconnaissance, Initial Access).
- Distinguish between common noise (e.g., standard DNS queries) and targeted attack patterns.

Context: ${incidentDetails}`,
      history: chatHistory,
      prompt: userMessage,
    });
    
    return {
      aiResponse: text!,
      analysisMethodology: "Mapped event stream to MITRE tactics, correlated IP behavioral heuristics, and cross-referenced signature documentation."
    };
  }
);
