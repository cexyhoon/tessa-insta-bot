"use strict";

module.exports = {
  config: {
    name: "filteruser",
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 2,
    shortDescription: "Filter users saved in the Instagram bot database",
    longDescription: "List saved DM contacts by name, bot-ban status or warning status. No Instagram users are removed or blocked.",
    category: "owner",
    guide: "{pn} all | {pn} banned | {pn} warned | {pn} name <keyword>"
  },

  onStart: async function ({ args, message, usersData }) {
    const action = String(args[0] || "all").toLowerCase();
    const all = await usersData.getAll();
    let rows = Array.isArray(all) ? all : [];
    if (action === "banned") rows = rows.filter(user => user?.banned?.status === true);
    else if (action === "warned") rows = rows.filter(user => Array.isArray(user?.data?.warnings) && user.data.warnings.length);
    else if (action === "name") {
      const keyword = args.slice(1).join(" ").trim().toLowerCase();
      if (!keyword) return message.reply("ব্যবহার: filteruser name <keyword>");
      rows = rows.filter(user => String(user?.name || "").toLowerCase().includes(keyword));
    } else if (action !== "all") {
      return message.reply("ব্যবহার: filteruser all | banned | warned | name <keyword>");
    }
    rows = rows.slice(0, 50);
    if (!rows.length) return message.reply("🔎 কোনো matching user পাওয়া যায়নি।");
    return message.reply("👥 FILTERED INSTAGRAM USERS\n\n" + rows.map((user, i) => {
      const flags = [];
      if (user?.banned?.status) flags.push("BANNED");
      if (user?.data?.warnings?.length) flags.push("WARN " + user.data.warnings.length);
      return (i + 1) + ". " + (user.name || "Unknown") + "\nID: " + user.userID + (flags.length ? "\n" + flags.join(" • ") : "");
    }).join("\n\n") + "\n\nShowing up to 50 records.");
  }
};
