"use strict";

module.exports = {
  config: {
    name: "jorip",
    aliases: ["survey"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 15,
    role: { onStart: 5, onReply: 0 },
    shortDescription: "Broadcast a survey to saved Instagram DM contacts",
    longDescription: "Send a survey to saved 1:1 DM conversations, forward replies to bot owners, and relay owner responses.",
    category: "owner",
    guide: "{pn} <survey text>"
  },

  onStart: async function ({ api, message, event, args, threadsData, commandName }) {
    const content = args.join(" ").trim() || String(event.messageReply?.body || "").trim();
    if (!content) return message.reply("ব্যবহার: jorip <survey question>");
    if (content.length > 2000) return message.reply("❌ Survey text ২,০০০ অক্ষরের মধ্যে রাখুন।");

    const all = await threadsData.getAll();
    const targets = [...new Set((Array.isArray(all) ? all : [])
      .filter(item => item?.threadID && item.isGroup !== true)
      .filter(item => item.banned?.status !== true && item.data?.banned?.status !== true)
      .map(item => String(item.threadID))
      .filter(id => id !== String(event.threadID)))];
    if (!targets.length) return message.reply("❌ পাঠানোর মতো saved Instagram DM পাওয়া যায়নি।");

    await message.reply("📊 Survey পাঠানো শুরু হচ্ছে। DM count: " + targets.length);
    let sent = 0, failed = 0;
    const body = "📊 TESSA SURVEY\n\n" + content + "\n\n↩️ এই DM-এ reply দিয়ে আপনার মতামত জানান।";
    for (const threadID of targets) {
      try {
        const info = await api.sendMessage(body, threadID);
        if (info?.messageID) {
          global.InstaBot.onReply.set(String(info.messageID), {
            commandName,
            type: "joripReply",
            ownerID: String(event.senderID)
          });
        }
        sent++;
      } catch (error) {
        failed++;
        console.warn("[JORIP] Survey send failed:", threadID, error?.message || error);
      }
      await new Promise(resolve => setTimeout(resolve, 900));
    }
    return message.reply(`📊 Survey broadcast complete.\n• Total: ${targets.length}\n• Sent: ${sent}\n• Failed: ${failed}`);
  },

  onReply: async function ({ api, event, Reply, message, commandName }) {
    const senderID = String(event.senderID || event.userID || event.author || "");
    const owners = (global.InstaBot.config.ownerBot || []).map(String);
    const admins = [...new Set([...owners, ...(global.InstaBot.config.adminBot || []).map(String)])];
    const text = String(event.body || "").trim();
    if (!text) return message.reply("একটি reply message লিখুন।");

    if (Reply.type === "joripReply") {
      const ownerIDs = Reply.ownerID ? [String(Reply.ownerID)] : owners;
      const name = await global.db?.usersData?.getName(senderID).catch(() => senderID) || senderID;
      let forwarded = 0;
      for (const ownerID of ownerIDs) {
        try {
          const info = await api.sendMessage(
            "📩 SURVEY RESPONSE\n\nUser: " + name + "\nUser ID: " + senderID + "\nDM thread: " + event.threadID + "\n\n" + text,
            ownerID
          );
          if (info?.messageID) {
            global.InstaBot.onReply.set(String(info.messageID), {
              commandName,
              type: "ownerReply",
              originalThreadID: String(event.threadID),
              originalUserID: senderID,
              originalMessage: text
            });
          }
          forwarded++;
        } catch (error) {
          console.warn("[JORIP] Owner forward failed:", ownerID, error?.message || error);
        }
      }
      return message.reply(forwarded ? "✅ আপনার মতামত owner-এর কাছে পাঠানো হয়েছে।" : "❌ মতামত পাঠানো যায়নি।");
    }

    if (Reply.type === "ownerReply") {
      if (!admins.includes(senderID)) return;
      const targetThread = String(Reply.originalThreadID || "");
      if (!targetThread) return message.reply("❌ Original DM thread পাওয়া যায়নি।");
      try {
        await api.sendMessage("📢 SURVEY TEAM REPLY\n\n" + text, targetThread);
        return message.reply("✅ উত্তরটি user-এর Instagram DM-এ পাঠানো হয়েছে।");
      } catch (error) {
        return message.reply("❌ উত্তর পাঠানো যায়নি: " + String(error?.message || error).slice(0, 200));
      }
    }
  }
};
