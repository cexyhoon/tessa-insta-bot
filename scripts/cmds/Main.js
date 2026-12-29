"use strict";

const approved = require("./Approvedgc");

module.exports = {
  config: {
    name: "main",
    aliases: ["mainaccess"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 3,
    role: 2,
    shortDescription: "Manage main-command access for Instagram DM threads",
    category: "owner",
    guide: "main approve <threadID> | main remove <threadID> | main check | main list | main stats | main on/off"
  },

  onStart: async function (params) {
    const args = params.args || [];
    const action = String(args[0] || "help").toLowerCase();
    const id = String(args[1] || params.event.threadID);
    const wl = global.InstaBot.config.whiteListModeThread || { enable: false, whiteListThreadIds: [] };
    const ids = Array.isArray(wl.whiteListThreadIds) ? wl.whiteListThreadIds.map(String) : [];

    if (action === "check") {
      return params.message.reply(ids.includes(String(params.event.threadID))
        ? "✅ Main access এই DM-এ approved."
        : "❌ Main access এই DM-এ approved নয়.");
    }
    if (action === "approve") return approved.onStart({ ...params, args: ["add", id] });
    if (["remove", "del", "disapproved"].includes(action)) return approved.onStart({ ...params, args: ["del", id] });
    if (action === "list") return approved.onStart({ ...params, args: ["list"] });
    if (action === "stats") return approved.onStart({ ...params, args: ["stats"] });
    if (action === "on" || action === "off") return approved.onStart({ ...params, args: [action] });
    return params.message.reply("ব্যবহার:\nmain approve <threadID>\nmain remove <threadID>\nmain check\nmain list\nmain stats\nmain on/off");
  }
};
