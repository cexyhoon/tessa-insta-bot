"use strict";

module.exports = {
  config: {
    name: "adduser",
    aliases: ["addmember"],
    version: "1.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 1,
    shortDescription: "Add a user to the current Instagram group DM",
    category: "box chat",
    guide: "{pn} <Instagram username or user ID> [username or ID ...]"
  },

  onStart: async function ({ api, args, event, message }) {
    const threadID = String(event.threadID);
    const thread = await api.getThreadInfo(threadID);
    if (!thread?.isGroup) return message.reply("❌ এই কমান্ডটি শুধু Instagram Group DM-এ কাজ করবে।");

    const inputs = [...(args || [])];
    for (const id of Object.keys(event.mentions || {})) inputs.push(id);
    if (event.messageReply?.senderID) inputs.push(String(event.messageReply.senderID));
    const uniqueInputs = [...new Set(inputs.map(x => String(x).trim().replace(/^@/, "")).filter(Boolean))];
    if (!uniqueInputs.length) return message.reply("ব্যবহার: adduser <Instagram username বা user ID>");

    const botID = String(api.getCurrentUserID());
    const current = new Set((thread.participantIDs || []).map(String));
    const resolved = [];
    const failed = [];

    for (const input of uniqueInputs) {
      try {
        let id = input;
        if (!/^\d+$/.test(input)) {
          const user = await api.getUserInfoByUsername(input);
          id = String(user?.pk || user?.id || "");
        }
        if (!/^\d+$/.test(id)) throw new Error("এই username থেকে Instagram user ID পাওয়া যায়নি");
        if (id === botID || current.has(id)) throw new Error("Bot নিজে বা user আগে থেকেই group-এ আছে");
        resolved.push(id);
      } catch (error) {
        failed.push(input + ": " + error.message);
      }
    }

    const ids = [...new Set(resolved)];
    if (ids.length) {
      if (typeof api.addUserToGroup !== "function") {
        return message.reply("❌ এই hoonica version-এ group member add API পাওয়া যায়নি।");
      }
      try {
        for (const id of ids) await api.addUserToGroup(id, threadID);
      } catch (error) {
        failed.push("Instagram API: " + error.message);
      }
    }

    const lines = [];
    if (ids.length && !failed.some(x => x.startsWith("Instagram API:"))) lines.push("✅ Add request পাঠানো হয়েছে: " + ids.length + " জন");
    if (failed.length) lines.push("❌ ব্যর্থ:\n" + failed.join("\n"));
    return message.reply(lines.join("\n") || "কোনো user add করা যায়নি।");
  }
};
