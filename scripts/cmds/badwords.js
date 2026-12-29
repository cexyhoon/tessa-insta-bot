"use strict";

const { hasCurrentUserPermission } = require("../utils/rolePermissions");

function splitWords(value) {
  return String(value || "").split(/[,|]/).map(word => word.trim().toLowerCase()).filter(Boolean);
}
function mask(word) {
  if (word.length <= 2) return word[0] + "*";
  return word[0] + "*".repeat(word.length - 2) + word.at(-1);
}
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
  config: {
    name: "badwords",
    aliases: ["badword"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 3,
    role: 2,
    shortDescription: "Moderate forbidden words in Instagram DMs",
    longDescription: "Maintain a per-DM forbidden-word list and warn users when they use a matching word.",
    category: "moderation",
    guide: "{pn} add <words separated by , or |> | {pn} del <words> | {pn} list [hide] | {pn} on | {pn} off | {pn} unwarn [userID]"
  },

  onStart: async function ({ args, event, message, threadsData, usersData }) {
    if (!await hasCurrentUserPermission(event.senderID, 2, event.threadID)) {
      return message.reply("❌ এই moderation সেটিংস শুধু bot admin/owner পরিবর্তন করতে পারবে।");
    }
    const threadID = String(event.threadID);
    const thread = await threadsData.get(threadID) || await threadsData.create(threadID);
    const data = thread.data?.badWords || { words: [], violationUsers: {} };
    data.words = Array.isArray(data.words) ? data.words : [];
    data.violationUsers = data.violationUsers || {};
    const action = String(args[0] || "").toLowerCase();
    const words = splitWords(args.slice(1).join(" "));

    if (action === "add") {
      if (!words.length) return message.reply("ব্যবহার: badwords add word1, word2");
      const added = words.filter(word => word.length >= 2 && !data.words.includes(word));
      data.words = [...new Set([...data.words, ...added])];
      await threadsData.set(threadID, data, "data.badWords");
      return message.reply(added.length ? "✅ যোগ হয়েছে: " + added.join(", ") : "কোনো নতুন শব্দ যোগ হয়নি।");
    }
    if (["del", "delete", "remove"].includes(action)) {
      if (!words.length) return message.reply("ব্যবহার: badwords del word1, word2");
      data.words = data.words.filter(word => !words.includes(word));
      await threadsData.set(threadID, data, "data.badWords");
      return message.reply("✅ শব্দের তালিকা আপডেট হয়েছে।");
    }
    if (["list", "all"].includes(action)) {
      if (!data.words.length) return message.reply("এই DM-এ কোনো forbidden word সেট করা নেই।");
      return message.reply("📋 Forbidden words:\n" + data.words.map(word => args[1] === "hide" ? mask(word) : word).join(", "));
    }
    if (action === "on" || action === "off") {
      await threadsData.set(threadID, action === "on", "settings.badWords");
      return message.reply(action === "on" ? "✅ DM word moderation চালু হয়েছে।" : "⏸️ DM word moderation বন্ধ হয়েছে।");
    }
    if (action === "unwarn") {
      const target = String(args[1] || event.messageReply?.senderID || event.senderID);
      data.violationUsers[target] = Math.max(0, Number(data.violationUsers[target] || 0) - 1);
      await threadsData.set(threadID, data, "data.badWords");
      const name = await usersData.getName(target).catch(() => target);
      return message.reply("✅ " + name + "-এর warning count এক ধাপ কমানো হয়েছে।");
    }
    return message.reply("ব্যবহার:\nbadwords add <words>\nbadwords del <words>\nbadwords list [hide]\nbadwords on/off\nbadwords unwarn [userID]");
  },

  onChat: async function ({ event, message, threadsData, prefix }) {
    const body = String(event.body || "").trim();
    if (!body || !event.senderID || body.startsWith(prefix || ".")) return;
    const firstWord = body.split(/\\s+/)[0].toLowerCase();
    if (["badwords", "badword"].includes(firstWord)) return;
    const threadID = String(event.threadID);
    const thread = await threadsData.get(threadID);
    if (!thread || thread.isGroup === true || thread.settings?.badWords !== true) return;
    const data = thread.data?.badWords;
    if (!Array.isArray(data?.words) || !data.words.length) return;

    const normalized = body.toLowerCase();
    const match = data.words.find(word => {
      const re = new RegExp("(^|[^\\p{L}\\p{N}_])" + escapeRegExp(word) + "([^\\p{L}\\p{N}_]|$)", "iu");
      return re.test(normalized);
    });
    if (!match) return;

    data.violationUsers = data.violationUsers || {};
    const count = Number(data.violationUsers[String(event.senderID)] || 0) + 1;
    data.violationUsers[String(event.senderID)] = count;
    await threadsData.set(threadID, data, "data.badWords");
    return message.reply(`⚠️ এই DM-এ নিষিদ্ধ শব্দ শনাক্ত হয়েছে: ${mask(match)}\nWarning: ${count}\nবারবার হলে bot-এর DM access বন্ধ করা হতে পারে।`);
  }
};
