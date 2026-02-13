import { App } from "@slack/bolt";
import { config } from "./config.js";
import { analyzeMessage } from "./analyzer.js";
import { generateScold, generateRoast } from "./responder.js";

const app = new App({
  token: config.slack.botToken,
  signingSecret: config.slack.signingSecret,
  appToken: config.slack.appToken,
  socketMode: true,
});

let botUserId: string | undefined;

// Listen to app_mention events (when someone tags @Kutos)
app.event("app_mention", async ({ event, client, say }) => {
  try {
    // Check if this mention is in a thread (replying to a message)
    const threadTs = event.thread_ts;
    if (!threadTs) {
      // Not in a thread — just a regular mention, respond with a fun message
      await say({
        text: "👀 You called? Tag me in a thread reply to report a message and I'll roast the bully! — Kutos, Decentralised HR 🎤",
        thread_ts: event.ts,
      });
      return;
    }

    // Get the parent message (the one being reported)
    const result = await client.conversations.replies({
      channel: event.channel,
      ts: threadTs,
      limit: 1,
      inclusive: true,
    });

    const parentMessage = result.messages?.[0];
    if (!parentMessage || !parentMessage.text || !parentMessage.user) {
      await say({
        text: "Hmm, I can't find the original message. Tag me under a specific message! — Kutos, Decentralised HR 🎤",
        thread_ts: threadTs,
      });
      return;
    }

    // Don't roast bot messages
    if (parentMessage.bot_id) {
      await say({
        text: "I don't roast fellow bots. Professional courtesy. 🤖🤝 — Kutos, Decentralised HR 🎤",
        thread_ts: threadTs,
      });
      return;
    }

    // Get the bully's name
    let bullyName = "friend";
    try {
      const userInfo = await client.users.info({ user: parentMessage.user });
      bullyName =
        userInfo.user?.profile?.display_name ||
        userInfo.user?.real_name ||
        "friend";
    } catch {
      // Fall back to generic name
    }

    // Generate a funny roast
    const roast = await generateRoast(bullyName, parentMessage.text);

    await say({
      text: roast,
      thread_ts: threadTs,
    });

    console.log(`[KUTOS] 🎤 Roasted ${bullyName} after being tagged`);
  } catch (error) {
    console.error("[KUTOS] Error handling mention:", error);
  }
});

// Listen to all messages for auto-detection
app.message(async ({ message, say, client }) => {
  // Skip bot messages and messages without text
  if (message.subtype || !("text" in message) || !message.text) return;

  // Skip messages that mention the bot (handled by app_mention)
  if (!botUserId) {
    try {
      const auth = await client.auth.test();
      botUserId = auth.user_id as string;
    } catch {}
  }
  if (botUserId && message.text.includes(`<@${botUserId}>`)) return;

  const text = message.text;
  const userId = message.user;

  try {
    const analysis = await analyzeMessage(text);

    if (analysis.isBullying) {
      // Look up the user's display name
      let userName = "friend";
      try {
        const userInfo = await client.users.info({ user: userId });
        userName =
          userInfo.user?.profile?.display_name ||
          userInfo.user?.real_name ||
          "friend";
      } catch {
        // Fall back to generic name
      }

      const scold = await generateScold(
        userName,
        analysis.severity,
        analysis.explanation
      );

      // Reply in a thread under the offending message
      await say({
        text: scold,
        thread_ts: message.ts,
      });

      console.log(
        `[KUTOS] Detected ${analysis.severity} bullying from ${userName}: ${analysis.explanation}`
      );
    }
  } catch (error) {
    console.error("[KUTOS] Error analyzing message:", error);
  }
});

// Slash command: /kutos-status
app.command("/kutos-status", async ({ ack, respond }) => {
  await ack();

  const responses = [
    "Kutos is ALWAYS watching. Be kind to each other, or face the consequences. — Kutos, Decentralised HR",
    "HR status: ACTIVE. Bullying tolerance level: ZERO. Dramatic flair level: MAXIMUM. — Kutos, Decentralised HR",
    "All systems operational. Currently monitoring this channel for bad vibes. You've been warned. — Kutos, Decentralised HR",
    "Kutos here. I've got my eye on every message. Play nice, people. — Kutos, Decentralised HR",
    "Decentralised HR reporting for duty. No manager to complain to — I AM the manager. — Kutos, Decentralised HR",
  ];

  const random = responses[Math.floor(Math.random() * responses.length)];
  await respond(random);
});

(async () => {
  await app.start();
  console.log("⚡ Kutos is online! Decentralised HR is watching...");
})();
