"use strict";

module.exports = {
  config: {
    name: "firstseen",
    aliases: ["joindate", "joined", "jointime"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 0,
    shortDescription: "Show when the bot first recorded an Instagram user",
    longDescription: "Show the first-seen timestamp in this bot's local user database. Instagram DM does not expose a group-join date.",
    category: "user",
    guide: "{pn} [userID | reply]"
  },

  onStart: async function ({ event, args, usersData, message }) {
    const targetID = String(
      event.messageReply?.senderID ||
      Object.keys(event.mentions || {})[0] ||
      args[0] ||
      event.senderID ||
      event.userID ||
      ""
    );
    if (!targetID) return message.reply("❌ User ID পাওয়া যায়নি।");

    try {
      let user = await usersData.get(targetID);
      if (!user) return message.reply("এই user-এর কোনো আগের first-seen record নেই। Bot আগে user-টিকে record করলে এই command ব্যবহার করুন।");
      const name = user?.name || await usersData.getName(targetID);
      const timestamp = user?.createdAt ? new Date(user.createdAt) : null;
      if (!timestamp || Number.isNaN(timestamp.getTime())) {
        return message.reply("এই user-এর first-seen timestamp database-এ পাওয়া যায়নি।");
      }
      const date = timestamp.toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "long", timeStyle: "medium" });
      const days = Math.floor(Math.max(0, Date.now() - timestamp.getTime()) / 86400000);
      return message.reply(
        `📌 BOT FIRST-SEEN RECORD\n👤 Name: ${name}\n🆔 User ID: ${targetID}\n📅 First recorded: ${date}\n⌛ Since: ${days} day(s)\n\n⚠️ এটি bot-এর database-এ প্রথম record হওয়ার সময়; Instagram account বা group join date নয়।`
      );
    } catch (error) {
      console.error("[FIRSTSEEN]", error?.message || error);
      return message.reply("❌ First-seen তথ্য পাওয়া যায়নি: " + String(error?.message || error).slice(0, 200));
    }
  }
};
