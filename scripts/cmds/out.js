"use strict";

module.exports = {
  config: {
    name: "out",
    aliases: ["hidechat"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 10,
    role: 2,
    shortDescription: "Hide the current Instagram DM thread",
    longDescription: "Hide the current DM from the bot account's inbox. Instagram has no Facebook-style group leave operation.",
    category: "system",
    guide: "{pn} confirm"
  },

  onStart: async function ({ args, api, event, message }) {
    if (String(args[0] || "").toLowerCase() !== "confirm") {
      return message.reply("⚠️ এটি current DM-টি bot account-এর inbox থেকে hide করবে। নিশ্চিত হলে: out confirm");
    }
    const native = api.api || api;
    if (typeof native.hideThread !== "function") {
      return message.reply("❌ এই hoonica API version-এ hideThread method নেই; কোনো পরিবর্তন করা হয়নি।");
    }
    try {
      await native.hideThread(String(event.threadID));
      return message.reply("✅ Current Instagram DM thread hide করা হয়েছে। এটি group leave বা message delete নয়।");
    } catch (error) {
      console.error("[OUT]", error?.message || error);
      return message.reply("❌ DM hide করা যায়নি: " + String(error?.message || error).slice(0, 200));
    }
  }
};
