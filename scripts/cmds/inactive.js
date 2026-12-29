module.exports = {
  config: {
    name: "inactive",
    aliases: ["unactive", "clean"],
    version: "1.0",
    author: "Hoon",
    countDown: 5,
    role: 1,
    category: "group",
    shortDescription: "List or remove members with no recent messages",
    guide: "{pn} list <days>\n{pn} kick <days> confirm"
  },
  onStart: async function ({ args, event, api, message }) {
    const action = String(args[0] || "").toLowerCase();
    const days = Number(args[1] || 30);
    if (!["list", "kick"].includes(action) || !Number.isInteger(days) || days < 1 || days > 365) {
      return message.reply("Usage: inactive list <days> | inactive kick <days> confirm (1-365 days)");
    }
    const threadID = String(event.threadID);
    const info = await api.getThreadInfo(threadID);
    if (!info?.isGroup) return message.reply("This command only works in Instagram group chats.");
    const tracker = require("../utils/spamTracker");
    const activity = await tracker.getThreadUserActivity(threadID, days);
    const botID = String(api.getCurrentUserID());
    const members = (info.userInfo || []).filter(user => user?.id && String(user.id) !== botID);
    const inactive = members.filter(user => !activity[String(user.id)]);
    if (inactive.length === 0) return message.reply(`No members have been inactive for ${days} days or more, based on messages recorded while this bot was online.`);
    const lines = inactive.slice(0, 40).map((user, i) => `${i + 1}. ${user.name || user.username || user.id} (@${user.username || user.id})`);
    if (action === "list") {
      return message.reply(`INACTIVE MEMBERS (last ${days} days)\n\n${lines.join("\n")}\n\nFound: ${inactive.length}\nNote: tracking starts only while this bot is online; older activity may be unknown.`);
    }
    if (String(args[2] || "").toLowerCase() !== "confirm") {
      return message.reply(`Found ${inactive.length} inactive members. To remove them, run: inactive kick ${days} confirm`);
    }
    const admins = (info.adminIDs || []).map(item => String(item.id || item));
    if (!admins.includes(botID)) return message.reply("The bot must be a group admin to remove members.");
    let removed = 0, failed = 0;
    for (const user of inactive) {
      try {
        await api.removeUserFromGroup(threadID, String(user.id));
        removed++;
      } catch (_) { failed++; }
    }
    return message.reply(`Inactive cleanup finished. Removed: ${removed}; failed: ${failed}.`);
  }
};
