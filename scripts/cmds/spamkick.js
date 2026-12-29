"use strict";

const WINDOW_MS = 10000;
const LIMIT = 5;
const WARN_COOLDOWN_MS = 20000;

module.exports = {
  config: {
    name: "spamguard",
    aliases: ["spamkick"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 2,
    shortDescription: "Enable DM spam warnings",
    longDescription: "Detect rapid repeated messages in a private Instagram DM and warn the sender. Instagram DM has no group kick operation.",
    category: "moderation",
    guide: "{pn} on | {pn} off | {pn} status"
  },

  onStart: async function ({ args, event, message, threadsData }) {
    const action = String(args[0] || "status").toLowerCase();
    if (!["on", "off", "status"].includes(action)) return message.reply("ব্যবহার: spamkick on | off | status");
    if (action === "status") {
      const enabled = await threadsData.get(event.threadID, "settings.spamGuard", false);
      return message.reply("DM spam guard: " + (enabled ? "ON" : "OFF") + `\nTrigger: ${LIMIT} messages / ${WINDOW_MS / 1000}s\nAction: warning only; no kick/block.`);
    }
    await threadsData.set(event.threadID, action === "on", "settings.spamGuard");
    return message.reply(action === "on" ? "✅ DM spam guard চালু হয়েছে।" : "⏸️ DM spam guard বন্ধ হয়েছে।");
  },

  onChat: async function ({ event, message, threadsData, prefix }) {
    const body = String(event.body || "").trim();
    if (!body || body.startsWith(prefix || ".")) return;
    const firstWord = body.split(/\\s+/)[0].toLowerCase();
    if (["spamguard", "spamkick"].includes(firstWord)) return;
    const threadID = String(event.threadID);
    const thread = await threadsData.get(threadID);
    if (!thread || thread.isGroup === true || thread.settings?.spamGuard !== true) return;

    const state = thread.data?.spamGuard || {};
    const senderID = String(event.senderID || event.userID || event.author || "");
    if (!senderID) return;
    const now = Date.now();
    const rows = Array.isArray(state[senderID]) ? state[senderID].filter(ts => now - ts <= WINDOW_MS) : [];
    rows.push(now);
    state[senderID] = rows;
    await threadsData.set(threadID, state, "data.spamGuard");

    if (rows.length >= LIMIT) {
      const lastWarn = Number(state[senderID + ":lastWarn"] || 0);
      if (now - lastWarn >= WARN_COOLDOWN_MS) {
        state[senderID + ":lastWarn"] = now;
        await threadsData.set(threadID, state, "data.spamGuard");
        return message.reply("⚠️ দ্রুত অনেকগুলো message পাঠানো হচ্ছে। একটু বিরতি দিন; Instagram DM-এ kick করার সুবিধা নেই, তাই শুধু warning দেওয়া হয়েছে।");
      }
    }
  }
};
