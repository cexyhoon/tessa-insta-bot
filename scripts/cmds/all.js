"use strict";

module.exports = {
  config: {
    name: "all",
    aliases: ["everyone", "tagall"],
    version: "1.0.0",
    author: "Hoon / Instagram port",
    countDown: 15,
    role: 1,
    shortDescription: "Send a group-wide @username message",
    category: "box chat",
    guide: "{pn} [optional message]"
  },

  onStart: async function ({ api, args, event, message }) {
    const info = await api.getThreadInfo(String(event.threadID));
    if (!info?.isGroup) return message.reply("❌ এই কমান্ডটি শুধু Group DM-এ কাজ করবে।");

    const botID = String(api.getCurrentUserID());
    const users = (info.userInfo || []).filter(u => String(u.id) !== botID);
    const handles = [...new Set(users.map(u => String(u.username || "").replace(/^@/, "").trim()).filter(Boolean))];
    if (!handles.length) return message.reply("❌ Group-এর কোনো username পাওয়া যায়নি।");

    const prefix = args?.join(" ").trim();
    const text = (prefix ? prefix + "\n" : "") + handles.map(name => "@" + name).join(" ");
    try {
      await api.sendMessage(text, String(event.threadID));
      return message.reply("✅ Group-এর " + handles.length + " জনের username-সহ message পাঠানো হয়েছে। Instagram mention notification নিশ্চিত নয়।");
    } catch (error) {
      return message.reply("❌ Message পাঠানো যায়নি: " + error.message);
    }
  }
};
