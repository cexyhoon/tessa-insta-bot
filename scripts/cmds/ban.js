"use strict";

const moment = require("moment-timezone");

module.exports = {
  config: {
    name: "ban",
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 2,
    shortDescription: "Restrict a user from using this Instagram bot",
    longDescription: "Apply or remove a bot-level ban. This does not block the user on Instagram.",
    category: "moderation",
    guide: "{pn} <userID> <reason> | {pn} unban <userID> | {pn} list"
  },

  onStart: async function ({ args, event, message, usersData }) {
    const action = String(args[0] || "").toLowerCase();
    if (action === "list") {
      const all = await usersData.getAll();
      const banned = (Array.isArray(all) ? all : []).filter(u => u?.banned?.status === true);
      return message.reply(banned.length
        ? "🚫 BOT-BANNED USERS\n" + banned.map(u => `• ${u.name || "Unknown"} — ${u.userID}\n  Reason: ${u.banned.reason || "Not set"}`).join("\n")
        : "কোনো user bot থেকে banned নেই।");
    }

    const unban = action === "unban";
    let targetID = unban ? args[1] : (event.messageReply?.senderID || Object.keys(event.mentions || {})[0] || args[0]);
    const reason = unban ? "" : args.slice(event.messageReply || Object.keys(event.mentions || {}).length ? 0 : 1).join(" ").trim();
    if (!targetID || !/^\d+$/.test(String(targetID))) {
      return message.reply("ব্যবহার: ban <userID> <reason> | ban unban <userID> | ban list");
    }
    targetID = String(targetID);
    const protectedIDs = new Set([
      ...(global.InstaBot?.config?.ownerBot || []),
      ...(global.InstaBot?.config?.adminBot || [])
    ].map(String));
    if (protectedIDs.has(targetID)) return message.reply("❌ Bot admin/owner-কে ban করা যাবে না।");

    const user = await usersData.get(targetID) || await usersData.create(targetID);
    if (unban) {
      if (user.banned?.status !== true) return message.reply("এই user bot থেকে banned নয়।");
      await usersData.set(targetID, { banned: {} });
      return message.reply("✅ User-এর bot ban তুলে নেওয়া হয়েছে: " + targetID);
    }
    if (!reason) return message.reply("❌ Ban করার কারণ লিখুন।");
    if (user.banned?.status === true) return message.reply("এই user আগেই banned আছে।");
    const date = moment().tz("Asia/Dhaka").format("DD/MM/YYYY HH:mm:ss");
    await usersData.set(targetID, { banned: { status: true, reason, date } });
    return message.reply(`🚫 User bot থেকে banned হয়েছে।\nID: ${targetID}\nReason: ${reason}\nDate: ${date}\n\nএটি Instagram account block করে না।`);
  }
};
