"use strict";

module.exports = {
  config: {
    name: "mymsg",
    aliases: ["msgcount"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 10,
    role: 0,
    shortDescription: "Count your recent messages in this Instagram DM",
    longDescription: "Count messages by participant in the recent Instagram DM history.",
    category: "utility",
    guide: "{pn} [userID]"
  },

  onStart: async function ({ api, event, args, message, usersData }) {
    if (typeof api.getThreadHistory !== "function") {
      return message.reply("❌ এই Instagram API build-এ thread history পড়ার method নেই।");
    }
    const threadID = String(event.threadID);
    const targetID = String(args[0] || event.messageReply?.senderID || event.senderID || event.userID || "");
    if (!targetID) return message.reply("❌ User ID পাওয়া যায়নি।");

    try {
      const history = await api.getThreadHistory(threadID, 100);
      const rows = Array.isArray(history)
        ? history
        : Array.isArray(history?.messages)
          ? history.messages
          : Array.isArray(history?.items)
            ? history.items
            : [];
      if (!rows.length) return message.reply("এই DM-এর recent message history পাওয়া যায়নি।");

      const count = rows.filter(item => {
        const sender = item.senderID ?? item.userID ?? item.user_id ?? item.sender?.id ?? item.author?.id;
        return String(sender || "") === targetID;
      }).length;
      const name = await usersData.getName(targetID).catch(() => targetID);
      return message.reply(
        `📊 Instagram DM message count\n👤 User: ${name}\n🆔 ID: ${targetID}\n💬 Recent messages: ${count}/${rows.length}\n\n⚠️ এটি সর্বশেষ ${rows.length}টি history item-এর গণনা; lifetime total নয়।`
      );
    } catch (error) {
      console.error("[MYMSG]", error?.message || error);
      return message.reply("❌ Instagram message history পড়া যায়নি: " + String(error?.message || error).slice(0, 250));
    }
  }
};
