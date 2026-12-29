"use strict";

const fs = require("fs");
const path = require("path");

function saveConfig() {
  const file = path.join(process.cwd(), "config.json");
  const disk = JSON.parse(fs.readFileSync(file, "utf8"));
  disk.adminOnly = global.InstaBot.config.adminOnly || { enable: false, ignoreCommand: [] };
  fs.writeFileSync(file, JSON.stringify(disk, null, 2));
}

module.exports = {
  config: {
    name: "adminonly",
    aliases: ["adboxonly", "onlyadminbox"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 3,
    role: 2,
    shortDescription: "Enable or disable bot-admin-only mode",
    longDescription: "Instagram DMs have no group admins, so this controls the global bot-admin-only mode.",
    category: "owner",
    guide: "{pn} on | {pn} off | {pn} status"
  },

  onStart: async function ({ args, message }) {
    const action = String(args[0] || "status").toLowerCase();
    const config = global.InstaBot.config;
    config.adminOnly = config.adminOnly || { enable: false, ignoreCommand: [] };
    if (action === "status") return message.reply("Admin-only mode: " + (config.adminOnly.enable ? "ON" : "OFF"));
    if (!["on", "off"].includes(action)) return message.reply("ব্যবহার: adminonly on | adminonly off | adminonly status");
    config.adminOnly.enable = action === "on";
    try { saveConfig(); } catch (error) { return message.reply("⚠️ Runtime setting বদলেছে, কিন্তু config.json save হয়নি: " + error.message); }
    return message.reply(action === "on" ? "🔒 Admin-only mode চালু হয়েছে।" : "🔓 Admin-only mode বন্ধ হয়েছে।");
  }
};
