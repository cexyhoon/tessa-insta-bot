"use strict";

module.exports = {
  config: {
    name: "join",
    version: "1.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 2,
    shortDescription: "Ask an Instagram group DM to add the bot",
    category: "owner",
    guide: "{pn} <group thread ID>"
  },

  onStart: async function ({ api, args, message }) {
    const threadID = String(args?.[0] || "").trim();
    if (!/^\d{8,}$/.test(threadID)) return message.reply("ব্যবহার: join <Instagram group thread ID>");
    const botID = String(api.getCurrentUserID());
    if (typeof api.addUserToGroup !== "function") {
      return message.reply("❌ এই hoonica version-এ group member add API পাওয়া যায়নি।");
    }
    try {
      const added = await api.addUserToGroup(botID, threadID);\n      if (added === false) throw new Error("Instagram did not accept the add request");
      return message.reply("✅ Group-এ bot add করার request পাঠানো হয়েছে। Instagram-এর permission/approval লাগতে পারে।");
    } catch (error) {
      return message.reply("❌ Group-এ join request পাঠানো যায়নি: " + error.message);
    }
  }
};
