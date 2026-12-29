"use strict";

const fs = require("fs");
const path = require("path");

function saveConfig() {
  const file = path.join(process.cwd(), "config.json");
  const disk = JSON.parse(fs.readFileSync(file, "utf8"));
  disk.whiteListModeThread = global.InstaBot.config.whiteListModeThread || { enable: false, whiteListThreadIds: [] };
  fs.writeFileSync(file, JSON.stringify(disk, null, 2));
}

module.exports = {
  config: {
    name: "approveddm",
    aliases: ["approvedgc", "apg"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 3,
    role: 2,
    shortDescription: "Manage approved Instagram DM threads",
    longDescription: "Maintain a DM-thread allowlist. Enable it to let only approved DM conversations use the bot; admins and owners always bypass.",
    category: "owner",
    guide: "{pn} add [threadID] | {pn} del <threadID> | {pn} list | {pn} on | {pn} off | {pn} stats"
  },

  onStart: async function ({ args, event, message, threadsData }) {
    const config = global.InstaBot.config;
    config.whiteListModeThread = config.whiteListModeThread || { enable: false, whiteListThreadIds: [] };
    const wl = config.whiteListModeThread;
    wl.whiteListThreadIds = Array.isArray(wl.whiteListThreadIds) ? wl.whiteListThreadIds.map(String) : [];
    const action = String(args[0] || "list").toLowerCase();

    if (action === "list") return message.reply(
      "📋 APPROVED INSTAGRAM DM THREADS\n" +
      (wl.whiteListThreadIds.length ? wl.whiteListThreadIds.map((id, i) => (i + 1) + ". " + id).join("\n") : "No approved DM threads") +
      "\n\nMode: " + (wl.enable ? "ON" : "OFF")
    );
    if (action === "stats") return message.reply("Approved DM threads: " + wl.whiteListThreadIds.length + "\nMode: " + (wl.enable ? "ON" : "OFF"));
    if (action === "on" || action === "off") {
      wl.enable = action === "on";
      try { saveConfig(); } catch (error) { return message.reply("⚠️ Runtime setting বদলেছে, কিন্তু config.json save হয়নি: " + error.message); }
      return message.reply(action === "on" ? "🔒 DM allowlist mode চালু হয়েছে।" : "🔓 DM allowlist mode বন্ধ হয়েছে।");
    }
    if (action === "add") {
      const id = String(args[1] || event.threadID);
      if (!/^\d+$/.test(id)) return message.reply("❌ Valid DM thread ID দিন।");
      const thread = await threadsData.get(id);
      if (!thread || thread.isGroup === true) return message.reply("❌ শুধু bot-এর সংরক্ষিত Instagram DM thread approve করা যাবে।");
      if (!wl.whiteListThreadIds.includes(id)) wl.whiteListThreadIds.push(id);
      try { saveConfig(); } catch (error) { return message.reply("⚠️ Runtime setting বদলেছে, কিন্তু config.json save হয়নি: " + error.message); }
      return message.reply("✅ DM thread approved: " + id);
    }
    if (["del", "remove", "delete"].includes(action)) {
      const id = String(args[1] || "");
      if (!id) return message.reply("ব্যবহার: approveddm del <threadID>");
      wl.whiteListThreadIds = wl.whiteListThreadIds.filter(item => item !== id);
      try { saveConfig(); } catch (error) { return message.reply("⚠️ Runtime setting বদলেছে, কিন্তু config.json save হয়নি: " + error.message); }
      return message.reply("✅ DM thread allowlist থেকে সরানো হয়েছে: " + id);
    }
    return message.reply("ব্যবহার: approveddm add [threadID] | del <threadID> | list | on | off | stats");
  }
};
