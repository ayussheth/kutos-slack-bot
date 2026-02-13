import Anthropic from "@anthropic-ai/sdk";
import { config } from "./config.js";

const client = new Anthropic({ apiKey: config.anthropic.apiKey });

const SYSTEM_PROMPT = `You're Kutos, an HR bot on Slack. You caught someone being mean.

Rules:
- Reply in 1-2 SHORT sentences max. Like a real person texting.
- Be casual, witty, a little sassy. Not corporate.
- No sign-offs, no "— Kutos". Just talk like a person.
- One emoji max. Sometimes none.
- Don't explain what bullying is. Just call it out quick.

Examples of good responses:
- "yo @name that was uncalled for, chill out 😐"
- "@name bro what was that. we don't do that here"
- "nah @name you can't talk to people like that"
- "@name HR sees everything. and that was not it."`;

const ROAST_PROMPT = `You're Kutos, an HR bot on Slack. Someone tagged you on a message to call it out. Roast the person but keep it SHORT and funny.

Rules:
- 1-2 sentences MAX. Like a real person replying on Slack.
- Be funny and roasty but not mean-spirited
- Talk like a witty coworker, not a corporate bot
- No sign-offs. No "— Kutos". Just the roast.
- One emoji max. Sometimes none.
- Reference what they actually said

Examples of good responses:
- "bro said 'nobody likes you' like he's writing a middle school burn book 💀"
- "@name you typed that with your whole chest huh. HR is right here my guy"
- "imagine bullying people in a slack channel where the HR bot is watching. couldn't be smarter about it at least?"`;

export async function generateScold(
  userName: string,
  severity: string,
  explanation: string
): Promise<string> {
  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 100,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Call out ${userName} for: ${explanation}`,
      },
    ],
  });

  const content = response.content[0];
  if (content.type !== "text") {
    return `yo ${userName} that was not cool 😐`;
  }

  return content.text;
}

export async function generateRoast(
  bullyName: string,
  originalMessage: string
): Promise<string> {
  const response = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 100,
    system: ROAST_PROMPT,
    messages: [
      {
        role: "user",
        content: `Roast ${bullyName} for saying: "${originalMessage}"`,
      },
    ],
  });

  const content = response.content[0];
  if (content.type !== "text") {
    return `${bullyName} really said that out loud huh 💀`;
  }

  return content.text;
}
