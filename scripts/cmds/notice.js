"use strict";

module.exports = {
  config: {
    name: "notice",
    aliases: ["broadcast", "bc", "announce"],
    version: "2.0.0",
    author: "Hoon",
    countDown: 10,
    role: 2,
    shortDescription: "Send an admin notice to stored Instagram DM threads",
    longDescription: "Broadcast a notice to the Instagram DM conversations known to the bot.",
    category: "system",
    guide: "{pn} <message>"
  },

  onStart: async function ({ api, message, event, args, threadsData }) {
    const content = args.join(" ").trim() || event.messageReply?.body?.trim();
    if (!content) return message.reply("ব্যবহার: notice <বার্তা>");
    if (content.length > 3000) return message.reply("❌ নোটিশ সর্বোচ্চ ৩,০০০ অক্ষরের হতে পারবে।");

    const allThreads = await threadsData.getAll().catch(() => []);
    const targets = [...new Set((Array.isArray(allThreads) ? allThreads : [])
      .filter(t => t && t.threadID && t.isGroup !== true)
      .filter(t => t.banned?.status !== true && t.data?.banned?.status !== true)
      .map(t => String(t.threadID))
      .filter(id => id !== String(event.threadID)))];

    if (!targets.length) return message.reply("❌ পাঠানোর মতো কোনো সংরক্ষিত DM thread পাওয়া যায়নি।");

    await message.reply(`📢 ${targets.length}টি Instagram DM-এ নোটিশ পাঠানো শুরু করছি।`);
    let success = 0;
    let failed = 0;

    for (const threadID of targets) {
      try {
        await api.sendMessage(`📢 NOTICE\n\n${content}\n\n— Tessa Instagram Bot`, threadID);
        success++;
      } catch (error) {
        failed++;
        console.error("[NOTICE] Send failed:", threadID, error?.message || error);
      }
      await new Promise(resolve => setTimeout(resolve, 900));
    }

    return message.reply(`📢 Broadcast শেষ।\n• মোট DM: ${targets.length}\n• সফল: ${success}\n• ব্যর্থ: ${failed}`);
  }
};
