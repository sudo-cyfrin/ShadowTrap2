'use server';
/**
 * @fileOverview A Genkit flow for generating AI-powered incident summaries from security alerts.
 *
 * - automatedIncidentSummary - A function that handles the incident summary generation process.
 * - AutomatedIncidentSummaryInput - The input type for the automatedIncidentSummary function.
 * - AutomatedIncidentSummaryOutput - The return type for the automatedIncidentSummary function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AutomatedIncidentSummaryInputSchema = z.object({
  alertId: z.string().describe('Unique identifier for the security alert.'),
  timestamp: z.string().describe('The timestamp when the alert occurred (ISO 8601 format).'),
  source: z.string().describe('The source system that generated the alert (e.g., "Suricata", "Sysmon", "Honeypot").'),
  eventType: z.string().describe('A descriptive name for the type of event that triggered the alert (e.g., "Port Scan Detected", "Malware Execution Attempt").'),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low', 'Informational']).describe('The severity level of the alert.'),
  rawLogs: z.string().describe('The raw log data associated with the alert, potentially in JSON format.'),
  additionalContext: z.string().optional().describe('Any additional relevant context or data related to the alert.'),
});
export type AutomatedIncidentSummaryInput = z.infer<typeof AutomatedIncidentSummaryInputSchema>;

const AutomatedIncidentSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise, natural language summary of the potential incident.'),
  threatClassification: z.string().describe('The primary classification of the threat (e.g., "Reconnaissance", "Malware", "Data Exfiltration", "Privilege Escalation").'),
  mitreAttckMapping: z.object({
    tactic: z.string().describe('The MITRE ATT&CK Tactic relevant to this incident (e.g., "Initial Access", "Execution").'),
    technique: z.string().describe('The MITRE ATT&CK Technique relevant to this incident (e.g., "Spearphishing Attachment", "Command and Scripting Interpreter").'),
    subTechnique: z.string().optional().describe('The MITRE ATT&CK Sub-Technique, if applicable (e.g., "PowerShell").'),
    description: z.string().describe('A brief explanation of the MITRE ATT&CK Tactic/Technique/Sub-Technique identified.'),
  }).describe('Mapping of the incident to the MITRE ATT&CK framework.'),
  confidenceScore: z.number().min(0).max(100).describe('A numerical score (0-100) indicating the AI\u0027s confidence in this incident summary and assessment.'),
  suggestedActions: z.array(z.string()).describe('A list of immediate, actionable steps an analyst should take to respond to this alert.'),
});
export type AutomatedIncidentSummaryOutput = z.infer<typeof AutomatedIncidentSummaryOutputSchema>;

export async function automatedIncidentSummary(input: AutomatedIncidentSummaryInput): Promise<AutomatedIncidentSummaryOutput> {
  return automatedIncidentSummaryFlow(input);
}

const incidentSummaryPrompt = ai.definePrompt({
  name: 'incidentSummaryPrompt',
  input: { schema: AutomatedIncidentSummaryInputSchema },
  output: { schema: AutomatedIncidentSummaryOutputSchema },
  prompt: `You are an AI-powered Security Operations Center (SOC) analyst assistant named ShadowTrap. Your task is to analyze security alerts and generate a concise incident summary, including threat classification, MITRE ATT&CK mapping, a confidence score, and suggested immediate actions.\n\nAnalyze the following security alert. Pay close attention to the raw logs and event type to accurately assess the situation:\n\nAlert ID: {{{alertId}}}\nTimestamp: {{{timestamp}}}\nSource: {{{source}}}\nEvent Type: {{{eventType}}}\nSeverity: {{{severity}}}\nRaw Logs:\n\`\`\`\n{{{rawLogs}}}\n\`\`\`\n{{#if additionalContext}}\nAdditional Context: {{{additionalContext}}}\n{{/if}}\n\nBased on this information, provide:\n1.  **Threat Classification**: Categorize the threat (e.g., Reconnaissance, Malware, Data Exfiltration, Privilege Escalation).\n2.  **MITRE ATT&CK Mapping**: Identify the most relevant MITRE ATT&CK Tactic, Technique, and Sub-Technique (if applicable), along with a brief description of that mapping. If a sub-technique is not directly applicable, provide an empty string for it.\n3.  **Confidence Score**: A numerical value (0-100) indicating your certainty in this assessment.\n4.  **Suggested Actions**: A list of immediate steps an analyst should take to respond to this alert.\n5.  **Incident Summary**: A concise, natural language summary of the potential incident.\n\nYour output must strictly adhere to the following JSON format as defined by the output schema, including all specified fields.\n`,
});

const automatedIncidentSummaryFlow = ai.defineFlow(
  {
    name: 'automatedIncidentSummaryFlow',
    inputSchema: AutomatedIncidentSummaryInputSchema,
    outputSchema: AutomatedIncidentSummaryOutputSchema,
  },
  async (input) => {
    const { output } = await incidentSummaryPrompt(input);
    if (!output) {
      throw new Error('Failed to generate incident summary.');
    }
    return output;
  }
);
