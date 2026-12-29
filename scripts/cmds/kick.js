"use strict";

module.exports = {
  config: {
    name: "kick",
    aliases: ["removeuser", "rmuser"],
    version: "1.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 1,
    shortDescription: "Remove a member from the current Instagram group DM",
    category: "box chat",
    guide: "{pn} @username (or reply to a member)"
  },

  onStart: async function ({ api, args, event, message }) {
    const threadID = String(event.threadID);
    const thread = await api.getThreadInfo(threadID);
    if (!thread?.isGroup) return message.reply("❌ এই কমান্ডটি শুধু Instagram Group DM-এ কাজ করবে।");

    const botID = String(api.getCurrentUserID());
    const admins = new Set((thread.adminIDs || []).map(x => String(typeof x === "object" ? x.id : x)));
    if (!admins.has(botID)) return message.reply("❌ Bot-কে এই group-এর admin হতে হবে।");

    const ids = [...new Set([
      ...Object.keys(event.mentions || {}),
      ...(event.messageReply?.senderID ? [String(event.messageReply.senderID)] : []),
      ...(args || []).filter(x => /^\d+$/.test(String(x))).map(String)
    ])].filter(id => id !== botID);

    if (!ids.length) return message.reply("ব্যবহার: kick @username অথবা কোনো member-এর message-এ reply করে kick");

    if (typeof api.removeUserFromGroup !== "function") {
      return message.reply("❌ এই hoonica version-এ group member remove API পাওয়া যায়নি।");
    }

    const removed = [], failed = [];
    for (const id of ids) {
      try {
        const removedResult = await api.removeUserFromGroup(id, threadID);\n        if (removedResult === false) throw new Error("Instagram did not accept the remove request");
        removed.push(id);
      } catch (error) {
        failed.push(id + ": " + error.message);
      }
    }
    return message.reply([
      removed.length ? "✅ Remove request পাঠানো হয়েছে: " + removed.length + " জন" : "",
      failed.length ? "❌ ব্যর্থ:\n" + failed.join("\n") : ""
    ].filter(Boolean).join("\n") || "কোনো পরিবর্তন হয়নি।");
  }
};
