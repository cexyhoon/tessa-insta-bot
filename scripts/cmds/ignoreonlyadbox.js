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
    name: "ignoreonlyadbox",
    aliases: ["ignoreadboxonly", "ignoreadminboxonly"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 3,
    role: 2,
    shortDescription: "Manage commands allowed during admin-only mode",
    category: "owner",
    guide: "{pn} add <command> | {pn} del <command> | {pn} list"
  },

  onStart: async function ({ args, message }) {
    const config = global.InstaBot.config;
    config.adminOnly = config.adminOnly || { enable: false, ignoreCommand: [] };
    config.adminOnly.ignoreCommand = Array.isArray(config.adminOnly.ignoreCommand) ? config.adminOnly.ignoreCommand : [];
    const action = String(args[0] || "").toLowerCase();
    const name = String(args[1] || "").toLowerCase();
    if (action === "list") return message.reply("📋 Admin-only exceptions:\n" + (config.adminOnly.ignoreCommand.join(", ") || "None"));
    if (!["add", "del", "delete", "remove"].includes(action) || !/^[a-z0-9_-]+$/.test(name)) {
      return message.reply("ব্যবহার: ignoreonlyadbox add <command> | del <command> | list");
    }
    if (action === "add") {
      if (!config.adminOnly.ignoreCommand.includes(name)) config.adminOnly.ignoreCommand.push(name);
    } else {
      config.adminOnly.ignoreCommand = config.adminOnly.ignoreCommand.filter(item => item !== name);
    }
    try { saveConfig(); } catch (error) { return message.reply("⚠️ Runtime setting বদলেছে, কিন্তু config.json save হয়নি: " + error.message); }
    return message.reply("✅ Admin-only exception list আপডেট হয়েছে।");
  }
};
