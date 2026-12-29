"use strict";

module.exports = {
  config: {
    name: "thdclean",
    aliases: ["thread-clean"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 10,
    role: 2,
    shortDescription: "Audit all saved Instagram DM thread records",
    longDescription: "Inspect saved DM records for malformed or group-shaped entries. No thread or message data is deleted.",
    category: "system",
    guide: "{pn}"
  },

  onStart: async function ({ threadsData, message }) {
    try {
      const all = await threadsData.getAll();
      const rows = Array.isArray(all) ? all : [];
      const dm = rows.filter(item => item?.threadID && item.isGroup !== true);
      const group = rows.filter(item => item?.isGroup === true);
      const malformed = rows.filter(item => !item?.threadID || !Array.isArray(item.members) || !item.settings || !item.data);
      const missingNames = dm.filter(item => !item.threadName).length;
      return message.reply([
        "🧹 INSTAGRAM THREAD DATABASE AUDIT",
        "Total saved records: " + rows.length,
        "DM threads: " + dm.length,
        "Group-shaped records: " + group.length,
        "Malformed records: " + malformed.length,
        "DM records without a name: " + missingNames,
        "Data deleted: 0",
        "Note: Instagram DM history and thread records are preserved."
      ].join("\n"));
    } catch (error) {
      console.error("[THDCLEAN]", error?.message || error);
      return message.reply("❌ Thread audit ব্যর্থ: " + String(error?.message || error).slice(0, 200));
    }
  }
};
