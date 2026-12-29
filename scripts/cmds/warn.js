"use strict";

module.exports = {
  config: {
    name: "warn",
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 3,
    role: 2,
    shortDescription: "Manage user warnings in an Instagram DM",
    longDescription: "Add, remove, list or clear manual warnings for a user; no automatic kick is attempted.",
    category: "moderation",
    guide: "{pn} add <userID> <reason> | {pn} remove <userID> | {pn} list [userID] | {pn} clear <userID>"
  },

  onStart: async function ({ args, event, message, usersData }) {
    const action = String(args[0] || "").toLowerCase();
    const targetID = String(args[1] || event.messageReply?.senderID || Object.keys(event.mentions || {})[0] || "");
    if (!["add", "remove", "list", "clear"].includes(action)) {
      return message.reply("ব্যবহার: warn add <userID> <reason> | warn remove <userID> | warn list [userID] | warn clear <userID>");
    }
    if (action === "list" && !targetID) {
      const all = await usersData.getAll();
      const rows = (Array.isArray(all) ? all : []).filter(u => Array.isArray(u?.data?.warnings) && u.data.warnings.length);
      return message.reply(rows.length
        ? "⚠️ WARNING LIST\n" + rows.map(u => `${u.name || u.userID}: ${u.data.warnings.length}`).join("\n")
        : "কোনো warning নেই।");
    }
    if (!/^\d+$/.test(targetID)) return message.reply("একটি valid Instagram user ID দিন।");
    const user = await usersData.get(targetID) || await usersData.create(targetID);
    const warnings = Array.isArray(user.data?.warnings) ? user.data.warnings : [];

    if (action === "add") {
      const reason = args.slice(2).join(" ").trim();
      if (!reason) return message.reply("ব্যবহার: warn add <userID> <reason>");
      warnings.push({ reason, by: String(event.senderID), at: new Date().toISOString() });
      await usersData.set(targetID, warnings, "data.warnings");
      return message.reply(`⚠️ Warning যোগ হয়েছে।\nUser: ${targetID}\nTotal: ${warnings.length}\nReason: ${reason}`);
    }
    if (action === "remove") {
      if (!warnings.length) return message.reply("এই user-এর কোনো warning নেই।");
      warnings.pop();
      await usersData.set(targetID, warnings, "data.warnings");
      return message.reply("✅ সর্বশেষ warning সরানো হয়েছে।");
    }
    if (action === "clear") {
      await usersData.set(targetID, [], "data.warnings");
      return message.reply("✅ সব warning মুছে দেওয়া হয়েছে।");
    }
    return message.reply(warnings.length
      ? `⚠️ ${targetID}-এর warnings:\n` + warnings.map((w,i) => `${i+1}. ${w.reason} — ${w.at}`).join("\n")
      : "এই user-এর কোনো warning নেই।");
  }
};
