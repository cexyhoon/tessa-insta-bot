"use strict";

module.exports = {
  config: {
    name: "callad",
    aliases: ["contactadmin", "report"],
    version: "2.0.0",
    author: "Hoon",
    countDown: 5,
    role: 0,
    shortDescription: "Send a private report to bot admins",
    longDescription: "Forward a text report to configured bot admins and allow a reply to be relayed back.",
    category: "contacts admin",
    guide: "{pn} <message>"
  },

  onStart: async function ({ args, event, message, usersData, commandName }) {
    const text = args.join(" ").trim();
    if (!text) return message.reply("ব্যবহার: callad <আপনার বার্তা>");

    const admins = (global.InstaBot?.config?.adminBot || []).map(String).filter(Boolean);
    if (!admins.length) return message.reply("❌ Bot config-এ কোনো adminBot সেট করা নেই।");

    const senderID = String(event.senderID || event.userID || event.author || "");
    if (!senderID) return message.reply("❌ আপনার user ID পাওয়া যায়নি।");
    const senderName = await usersData.getName(senderID).catch(() => "Instagram user");
    const payload = `📨 ADMIN REPORT\nFrom: ${senderName}\nUser ID: ${senderID}\n\n${text}`;

    let sent = 0;
    const failed = [];
    for (const adminID of admins) {
      try {
        const info = await global.InstaBot.api.sendMessage(payload, adminID);
        if (info?.messageID) {
          global.InstaBot.onReply.set(String(info.messageID), {
            commandName,
            messageID: String(info.messageID),
            threadID: String(event.threadID),
            messageIDSender: event.messageID,
            type: "userCallAdmin",
            userID: senderID
          });
        }
        sent++;
      } catch (error) {
        failed.push(`${adminID}: ${error?.message || error}`);
      }
    }

    return message.reply(`✅ ${sent} জন admin-কে report পাঠানো হয়েছে.${failed.length ? `\n⚠️ Failed: ${failed.join("; ")}` : ""}`);
  },

  onReply: async function ({ args, event, message, Reply, commandName }) {
    const senderID = String(event.senderID || event.userID || event.author || "");
    const adminIDs = (global.InstaBot?.config?.adminBot || []).map(String);
    const text = args.join(" ").trim();
    if (!text) return message.reply("রিপ্লাইয়ের সঙ্গে একটি বার্তা লিখুন।");

    if (Reply.type === "userCallAdmin") {
      if (!adminIDs.includes(senderID)) return;
      const userID = String(Reply.userID || "");
      if (!userID) return message.reply("❌ মূল ব্যবহারকারীর ID পাওয়া যায়নি।");
      try {
        const info = await global.InstaBot.api.sendMessage(`📩 Admin reply:\n${text}`, userID);
        if (info?.messageID) {
          global.InstaBot.onReply.set(String(info.messageID), {
            commandName,
            messageID: String(info.messageID),
            threadID: String(Reply.threadID),
            type: "adminReply",
            adminID: senderID,
            userID
          });
        }
        return message.reply("✅ ব্যবহারকারীকে উত্তর পাঠানো হয়েছে।");
      } catch (error) {
        return message.reply(`❌ পাঠানো যায়নি: ${error?.message || error}`);
      }
    }

    if (Reply.type === "adminReply") {
      if (senderID !== String(Reply.userID)) return;
      try {
        await global.InstaBot.api.sendMessage(`↩️ User reply:\n${text}`, String(Reply.adminID || adminIDs[0]));
        return message.reply("✅ Admin-কে উত্তর পাঠানো হয়েছে।");
      } catch (error) {
        return message.reply(`❌ পাঠানো যায়নি: ${error?.message || error}`);
      }
    }
  }
};
