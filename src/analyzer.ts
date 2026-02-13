import Anthropic from "@anthropic-ai/sdk";
import { config } from "./config.js";

const client = new Anthropic({ apiKey: config.anthropic.apiKey });

export interface AnalysisResult {
  isBullying: boolean;
  severity: "mild" | "moderate" | "severe";
  explanation: string;
}

const SYSTEM_PROMPT = `You are Kutos, a workplace conduct analyzer. Your job is to evaluate Slack messages for bullying, toxicity, and hostile behavior.

Analyze the given message and determine if it contains:
- Direct insults or name-calling
- Passive-aggressive remarks
- Harassment or intimidation
- Exclusion, gaslighting, or belittling
- Mocking or humiliating language
- Threats (direct or veiled)

Be calibrated: normal workplace banter, disagreements, and direct feedback are NOT bullying. Only flag genuinely hostile, demeaning, or toxic behavior.

Respond with ONLY valid JSON (no markdown, no code fences):
{
  "isBullying": true/false,
  "severity": "mild" | "moderate" | "severe",
  "explanation": "brief explanation of what was detected"
}

If the message is fine, respond:
{"isBullying": false, "severity": "mild", "explanation": ""}`;

export async function analyzeMessage(text: string): Promise<AnalysisResult> {
  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 256,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: `Analyze this Slack message:\n\n"${text}"` }],
  });

  const content = response.content[0];
  if (content.type !== "text") {
    return { isBullying: false, severity: "mild", explanation: "" };
  }

  try {
    // Strip markdown code fences if present
    const cleaned = content.text.replace(/```(?:json)?\s*/g, "").trim();
    return JSON.parse(cleaned) as AnalysisResult;
  } catch {
    console.error("Failed to parse analysis response:", content.text);
    return { isBullying: false, severity: "mild", explanation: "" };
  }
}
