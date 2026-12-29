"use strict";

module.exports = {
  config: {
    name: "mention",
    aliases: ["tag"],
    version: "1.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 0,
    shortDescription: "Send a message with selected Instagram @usernames",
    category: "box chat",
    guide: "{pn} @username [@username ...] [message]"
  },

  onStart: async function ({ api, args, event, message }) {
    const info = await api.getThreadInfo(String(event.threadID));
    if (!info?.isGroup) return message.reply("❌ এই কমান্ডটি শুধু Group DM-এ কাজ করবে।");

    const memberById = new Map((info.userInfo || []).map(u => [String(u.id), u]));
    const selected = new Map();
    for (const id of Object.keys(event.mentions || {})) {
      const user = memberById.get(String(id));
      if (user?.username) selected.set(String(user.id), user.username);
    }
    for (const raw of (args || [])) {
      const value = String(raw).replace(/^@/, "").trim();
      if (!value) continue;
      const user = (info.userInfo || []).find(u => String(u.username || "").toLowerCase() === value.toLowerCase());
      if (user?.username) selected.set(String(user.id), user.username);
    }
    if (!selected.size) return message.reply("❌ Group-এর member username দিন বা message-এ @mention করুন।");

    const note = (args || []).filter(x => !String(x).startsWith("@") && !/^\d+$/.test(String(x))).join(" ");
    const tags = [...selected.values()].map(name => "@" + name).join(" ");
    try {
      await api.sendMessage((note ? note + "\n" : "") + tags, String(event.threadID));
      return message.reply("✅ " + selected.size + " জনের username-সহ message পাঠানো হয়েছে। Instagram mention notification নিশ্চিত নয়।");
    } catch (error) {
      return message.reply("❌ Message পাঠানো যায়নি: " + error.message);
    }
  }
};
