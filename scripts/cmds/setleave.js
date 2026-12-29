module.exports = {
  config: {
    name: "setleave",
    aliases: ["setl"],
    version: "1.0",
    author: "Hoon",
    countDown: 3,
    role: 1,
    category: "group",
    shortDescription: "Configure Instagram group leave messages",
    guide: "{pn} on | off\n{pn} text <message>\n{pn} text reset"
  },
  onStart: async function ({ args, event, threadsData, message }) {
    const action = String(args[0] || "").toLowerCase();
    const { data = {}, settings = {} } = await threadsData.get(event.threadID);
    if (action === "on" || action === "off") {
      settings.sendLeaveMessage = action === "on";
      await threadsData.set(event.threadID, { settings });
      return message.reply(`Leave message ${action === "on" ? "enabled" : "disabled"}.`);
    }
    if (action === "text") {
      const raw = String(event.body || "");
      const text = raw.replace(/^\\S+\\s+text\\s*/i, "").trim();
      if (!text) return message.reply("Usage: setleave text <message> | setleave text reset");
      if (text.toLowerCase() === "reset") delete data.leaveMessage;
      else data.leaveMessage = text;
      await threadsData.set(event.threadID, { data });
      return message.reply(text.toLowerCase() === "reset" ? "Leave text reset." : "Leave text updated.");
    }
    return message.reply("Usage: setleave on | off | text <message> | text reset");
  }
};
