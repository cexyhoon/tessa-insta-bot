"use strict";

const KEY = "instagramDmBroadcastLists";

module.exports = {
  config: {
    name: "sendnoti",
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 2,
    shortDescription: "Manage named Instagram DM broadcast lists",
    longDescription: "Create contact lists using saved DM thread IDs and send admin notifications to those lists.",
    category: "owner",
    guide: "{pn} create <name> | {pn} add <name> <threadID> | {pn} remove <name> <threadID> | {pn} list | {pn} send <name> <message>"
  },

  onStart: async function ({ args, event, message, api, threadsData, globalData }) {
    const action = String(args[0] || "").toLowerCase();
    const name = String(args[1] || "").trim().toLowerCase();
    const lists = await globalData.get(KEY, "data", {}) || {};

    if (action === "list") {
      const names = Object.keys(lists);
      return message.reply(names.length
        ? "📋 DM broadcast lists:\n" + names.map(key => `• ${key}: ${lists[key].length} DM(s)`).join("\n")
        : "কোনো DM broadcast list তৈরি করা হয়নি।");
    }
    if (!name || !/^[a-z0-9_-]{2,32}$/.test(name)) {
      return message.reply("List name 2–32 অক্ষরের English letter/number/_/- হতে হবে।");
    }
    if (action === "create") {
      if (lists[name]) return message.reply("এই list আগে থেকেই আছে।");
      lists[name] = [];
      await globalData.set(KEY, lists, "data");
      return message.reply("✅ DM list তৈরি হয়েছে: " + name);
    }
    if (action === "add" || action === "remove") {
      const threadID = String(args[2] || (action === "add" ? event.threadID : ""));
      if (!threadID) return message.reply("ব্যবহার: sendnoti " + action + " <name> <threadID>");
      if (!lists[name]) return message.reply("❌ এই list পাওয়া যায়নি। আগে create করুন।");
      if (action === "add") {
        const thread = await threadsData.get(threadID);
        if (!thread || thread.isGroup === true) return message.reply("❌ শুধু bot-এর সংরক্ষিত Instagram DM thread যোগ করা যাবে।");
        if (!lists[name].includes(threadID)) lists[name].push(threadID);
      } else {
        lists[name] = lists[name].filter(id => String(id) !== threadID);
      }
      await globalData.set(KEY, lists, "data");
      return message.reply("✅ List আপডেট হয়েছে। মোট DM: " + lists[name].length);
    }
    if (action === "send") {
      const text = args.slice(2).join(" ").trim();
      if (!lists[name]) return message.reply("❌ এই list পাওয়া যায়নি।");
      if (!text) return message.reply("ব্যবহার: sendnoti send <name> <message>");
      if (text.length > 3000) return message.reply("❌ Message ৩,০০০ অক্ষরের মধ্যে রাখুন।");
      let sent = 0, failed = 0;
      for (const threadID of lists[name]) {
        try {
          await api.sendMessage("📢 ADMIN NOTIFICATION\n\n" + text, String(threadID));
          sent++;
        } catch (error) {
          failed++;
          console.warn("[SENDNOTI]", threadID, error?.message || error);
        }
        await new Promise(resolve => setTimeout(resolve, 900));
      }
      return message.reply(`📢 Notification complete.\n• List: ${name}\n• Sent: ${sent}\n• Failed: ${failed}`);
    }
    return message.reply("ব্যবহার:\nsendnoti create <name>\nsendnoti add <name> <threadID>\nsendnoti remove <name> <threadID>\nsendnoti list\nsendnoti send <name> <message>");
  }
};
