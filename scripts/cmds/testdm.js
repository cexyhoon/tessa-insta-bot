"use strict";

module.exports = {
  config: {
    name: "testdm",
    aliases: ["tdm"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 10,
    role: 2,
    shortDescription: "Test outbound Instagram DM delivery",
    category: "system",
    guide: "{pn}"
  },

  onStart: async function ({ api, message }) {
    const admins = [...new Set((global.InstaBot?.config?.adminBot || []).map(String).filter(Boolean))];
    if (!admins.length) return message.reply("❌ config.json-এ adminBot সেট করা নেই।");
    const results = [];
    for (const adminID of admins) {
      try {
        await api.sendMessage("✅ Tessa Instagram Bot outbound DM test — " + new Date().toISOString(), adminID);
        results.push(adminID + ": OK");
      } catch (error) {
        results.push(adminID + ": FAIL — " + String(error?.message || error).slice(0, 300));
      }
      await new Promise(resolve => setTimeout(resolve, 700));
    }
    return message.reply("📨 Instagram DM test result:\n" + results.join("\n"));
  }
};
