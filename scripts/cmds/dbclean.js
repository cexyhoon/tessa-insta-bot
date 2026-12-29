"use strict";

module.exports = {
  config: {
    name: "dbclean",
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 10,
    role: 2,
    shortDescription: "Audit and repair the current DM database record",
    longDescription: "Check the current Instagram DM record and restore missing basic fields without deleting user data.",
    category: "system",
    guide: "{pn}"
  },

  onStart: async function ({ event, message, threadsData, api }) {
    const threadID = String(event.threadID);
    try {
      let record = await threadsData.get(threadID);
      if (!record) record = await threadsData.create(threadID);
      const issues = [];
      if (!record.threadID) issues.push("missing threadID");
      if (!Array.isArray(record.members)) issues.push("members is not an array");
      if (!record.settings || typeof record.settings !== "object") issues.push("settings object missing");
      if (!record.data || typeof record.data !== "object") issues.push("data object missing");

      let refreshed = false;
      if (issues.length && typeof api.getThreadInfo === "function") {
        try {
          const live = await api.getThreadInfo(threadID);
          await threadsData.refreshInfo(threadID, live?.[threadID] || live || {});
          refreshed = true;
          record = await threadsData.get(threadID);
        } catch (_) {}
      }

      const remaining = [];
      if (!record?.threadID) remaining.push("threadID");
      if (!Array.isArray(record?.members)) remaining.push("members");
      if (!record?.settings || typeof record.settings !== "object") remaining.push("settings");
      if (!record?.data || typeof record.data !== "object") remaining.push("data");
      if (record?.isGroup !== false) {
        await threadsData.set(threadID, false, "isGroup");
        record.isGroup = false;
      }
      return message.reply([
        "🧹 INSTAGRAM DM DATABASE AUDIT",
        "Thread: " + threadID,
        "Initial issues: " + (issues.length ? issues.join(", ") : "None"),
        "Live refresh attempted: " + (refreshed ? "Yes" : "No"),
        "Remaining issues: " + (remaining.length ? remaining.join(", ") : "None"),
        "Data deletion: Never"
      ].join("\n"));
    } catch (error) {
      console.error("[DBCLEAN]", error?.message || error);
      return message.reply("❌ Database audit ব্যর্থ: " + String(error?.message || error).slice(0, 200));
    }
  }
};
