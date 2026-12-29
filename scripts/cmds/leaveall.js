"use strict";

module.exports = {
  config: {
    name: "leaveall",
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 30,
    role: 5,
    shortDescription: "Hide all saved Instagram DM threads",
    longDescription: "Hide all saved 1:1 DM threads from the bot account's inbox. This does not delete messages or leave groups.",
    category: "owner",
    guide: "{pn} confirm"
  },

  onStart: async function ({ args, api, message, threadsData }) {
    if (String(args[0] || "").toLowerCase() !== "confirm") {
      return message.reply("⚠️ এটি bot-এর saved সব Instagram DM inbox থেকে hide করবে। কোনো message delete হবে না। নিশ্চিত হলে: leaveall confirm");
    }
    const native = api.api || api;
    if (typeof native.hideThread !== "function") {
      return message.reply("❌ এই API version-এ hideThread method নেই; কোনো thread পরিবর্তন করা হয়নি।");
    }
    const all = await threadsData.getAll();
    const targets = [...new Set((Array.isArray(all) ? all : [])
      .filter(item => item?.threadID && item.isGroup !== true)
      .map(item => String(item.threadID)))];
    let success = 0;
    let failed = 0;
    for (const threadID of targets) {
      try {
        await native.hideThread(threadID);
        success++;
      } catch (error) {
        failed++;
        console.warn("[LEAVEALL] Could not hide:", threadID, error?.message || error);
      }
      await new Promise(resolve => setTimeout(resolve, 900));
    }
    return message.reply(`📥 DM inbox cleanup complete.\n• Found: ${targets.length}\n• Hidden: ${success}\n• Failed: ${failed}\n• Messages deleted: 0`);
  }
};
