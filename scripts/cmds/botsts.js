"use strict";

module.exports = {
  config: {
    name: "botsts",
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 0,
    shortDescription: "Show Tessa Instagram bot runtime status",
    category: "system",
    guide: "{pn}"
  },

  onStart: async function ({ message, api }) {
    const mem = process.memoryUsage();
    const commands = global.InstaBot?.commands?.size || 0;
    const uptime = Math.floor(process.uptime());
    const duration = [Math.floor(uptime / 86400) + "d", Math.floor((uptime % 86400) / 3600) + "h", Math.floor((uptime % 3600) / 60) + "m", uptime % 60 + "s"].join(" ");
    return message.reply([
      "📊 TESSA INSTAGRAM BOT STATUS",
      "🟢 Process: Online",
      "👤 Bot ID: " + (api.getCurrentUserID?.() || global.InstaBot?.userID || "Unknown"),
      "⚙️ Node.js: " + process.version,
      "⏱️ Uptime: " + duration,
      "📚 Loaded commands: " + commands,
      "🧠 Memory RSS: " + (mem.rss / 1024 / 1024).toFixed(1) + " MB",
      "💾 Heap used: " + (mem.heapUsed / 1024 / 1024).toFixed(1) + " MB"
    ].join("\n"));
  }
};
