"use strict";

module.exports = {
  config: {
    name: "kickall",
    version: "1.0.0",
    author: "Hoon / Instagram port",
    countDown: 10,
    role: 5,
    shortDescription: "Remove all other members from the current Instagram group DM",
    category: "box chat",
    guide: "{pn} confirm"
  },

  onStart: async function ({ api, args, event, message }) {
    if (String(args?.[0] || "").toLowerCase() !== "confirm") {
      return message.reply("⚠️ এটি group-এর অন্য সব সদস্যকে সরিয়ে দেবে। নিশ্চিত হলে kickall confirm লিখুন।");
    }

    const threadID = String(event.threadID);
    const thread = await api.getThreadInfo(threadID);
    if (!thread?.isGroup) return message.reply("❌ এই কমান্ডটি শুধু Instagram Group DM-এ কাজ করবে।");

    const botID = String(api.getCurrentUserID());
    const admins = new Set((thread.adminIDs || []).map(x => String(typeof x === "object" ? x.id : x)));
    if (!admins.has(botID)) return message.reply("❌ Bot-কে এই group-এর admin হতে হবে।");
    if (typeof api.removeUserFromGroup !== "function") {
      return message.reply("❌ এই hoonica version-এ group member remove API পাওয়া যায়নি।");
    }

    const targets = [...new Set((thread.participantIDs || []).map(String))].filter(id => id !== botID);
    if (!targets.length) return message.reply("অন্য কোনো member পাওয়া যায়নি।");

    let removed = 0;
    const failed = [];
    for (const id of targets) {
      try {
        const removedResult = await api.removeUserFromGroup(id, threadID);\n        if (removedResult === false) throw new Error("Instagram did not accept the remove request");
        removed++;
        await new Promise(resolve => setTimeout(resolve, 700));
      } catch (error) {
        failed.push(id + ": " + error.message);
      }
    }
    return message.reply("✅ Remove request: " + removed + "\n❌ Failed: " + failed.length + (failed.length ? "\n" + failed.join("\n") : ""));
  }
};
