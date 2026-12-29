"use strict";

module.exports = {
  config: {
    name: "igsearch",
    aliases: ["tag", "findig"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 8,
    role: 0,
    shortDescription: "Search Instagram users",
    longDescription: "Search Instagram accounts by username or display name.",
    category: "user",
    guide: "{pn} <username or name>"
  },

  onStart: async function ({ api, args, message }) {
    const query = args.join(" ").trim();
    if (!query) return message.reply("ব্যবহার: igsearch <username বা নাম>");
    const searchUsers = api.searchUsers || api.api?.searchUsers?.bind(api.api);
    if (typeof searchUsers !== "function") return message.reply("❌ এই API version-এ Instagram user search method নেই।");
    try {
      const result = await searchUsers(query, 10);
      const rows = Array.isArray(result) ? result : result?.users || result?.items || [];
      if (!rows.length) return message.reply("🔎 কোনো Instagram account পাওয়া যায়নি।");
      const output = rows.slice(0, 10).map((user, index) => {
        const username = user.username || user.userName || "unknown";
        const name = user.full_name || user.fullName || user.name || "—";
        const id = user.pk || user.id || user.userID || "N/A";
        return `${index + 1}. @${username}\n   Name: ${name}\n   ID: ${id}`;
      });
      return message.reply("🔎 INSTAGRAM SEARCH\n\n" + output.join("\n\n"));
    } catch (error) {
      console.error("[IGSEARCH]", error?.message || error);
      return message.reply("❌ Instagram search ব্যর্থ: " + String(error?.message || error).slice(0, 220));
    }
  }
};
