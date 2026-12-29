"use strict";

module.exports = {
  config: {
    name: "dbrefresh",
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 10,
    role: 2,
    shortDescription: "Refresh the current Instagram DM database records",
    longDescription: "Refresh the current DM thread and its known participants from Instagram; does not migrate or replace the JSON database.",
    category: "system",
    guide: "{pn}"
  },

  onStart: async function ({ api, event, message, threadsData, usersData }) {
    const threadID = String(event.threadID);
    try {
      const info = await api.getThreadInfo(threadID);
      await threadsData.refreshInfo(threadID, info?.[threadID] || info || {});
      const ids = new Set([String(event.senderID || event.userID || event.author || "")]);
      const botID = api.getCurrentUserID?.();
      if (botID) ids.add(String(botID));
      const participants = info?.userInfo && Array.isArray(info.userInfo)
        ? info.userInfo
        : Object.values(info?.userInfo || {});
      for (const person of participants) {
        const id = person?.id || person?.userID;
        if (id) ids.add(String(id));
      }
      let refreshed = 0;
      for (const id of ids) {
        if (!id) continue;
        try { await usersData.refreshInfo(id); refreshed++; } catch (_) {}
      }
      return message.reply(`✅ Instagram DM database refresh complete.\n• Thread: ${threadID}\n• User records refreshed: ${refreshed}\n• Backend: JSON (unchanged)`);
    } catch (error) {
      console.error("[DBREFRESH]", error?.message || error);
      return message.reply("❌ Instagram থেকে DM তথ্য refresh করা যায়নি: " + String(error?.message || error).slice(0, 250));
    }
  }
};
