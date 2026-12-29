module.exports = {
  config: {
    name: "grouptag",
    aliases: ["grtag"],
    version: "1.0.0",
    author: "Hoon",
    countDown: 3,
    role: 0,
    shortDescription: "Save reusable member groups",
    longDescription: "Create, manage and reuse named member groups in this chat",
    category: "group",
    guide: "grouptag add <name> (mention members) | del <name> (mention members) | tag <name> | list | info <name> | rename <old> | <new> | remove <name>"
  },

  onStart: async function ({ api, event, args, threadsData, message }) {
    const threadID = String(event.threadID);
    const action = String(args[0] || "").toLowerCase();
    const mentions = event.mentions || {};
    const mentionedIDs = Object.keys(mentions).map(String);
    const mentionNames = Object.fromEntries(
      mentionedIDs.map(id => [id, String(mentions[id] || "").replace(/^@/, "") || id])
    );

    let groups = await threadsData.get(threadID, "data.groupTags", []);
    if (!Array.isArray(groups)) groups = [];

    const save = async () => threadsData.set(threadID, groups, "data.groupTags");
    const find = name => groups.find(g => g.name.toLowerCase() === name.toLowerCase());
    const nameFromArgs = () => args.slice(1).filter(x => !/^@/.test(x)).join(" ").trim();

    if (action === "add") {
      const name = nameFromArgs();
      if (!name || !mentionedIDs.length)
        return message.reply("ব্যবহার: grouptag add <নাম> (সদস্যদের mention করুন)");
      let group = find(name);
      if (!group) {
        group = { name, users: {} };
        groups.push(group);
      }
      for (const id of mentionedIDs) group.users[id] = mentionNames[id];
      await save();
      return message.reply("✅ " + name + " গ্রুপে " + mentionedIDs.length + " জন যোগ হয়েছে।");
    }

    if (action === "del") {
      const name = nameFromArgs();
      const group = find(name);
      if (!group) return message.reply("❌ এই নামে কোনো tag group নেই।");
      if (!mentionedIDs.length) return message.reply("যাদের বাদ দিতে চান তাদের mention করুন।");
      let removed = 0;
      for (const id of mentionedIDs) {
        if (Object.prototype.hasOwnProperty.call(group.users, id)) {
          delete group.users[id];
          removed++;
        }
      }
      await save();
      return message.reply("✅ " + removed + " জনকে " + name + " থেকে বাদ দেওয়া হয়েছে।");
    }

    if (action === "list" || action === "all") {
      if (!groups.length) return message.reply("এই গ্রুপে কোনো saved tag group নেই।");
      return message.reply("📋 Saved tag groups:\n" + groups.map((g, i) =>
        (i + 1) + ". " + g.name + " (" + Object.keys(g.users || {}).length + " members)"
      ).join("\n"));
    }

    if (action === "info") {
      const group = find(nameFromArgs());
      if (!group) return message.reply("❌ এই নামে কোনো tag group নেই।");
      const users = Object.entries(group.users || {});
      return message.reply("📌 " + group.name + "\nMembers: " + users.length + "\n" +
        users.map(([id, name], i) => (i + 1) + ". " + name + " [" + id + "]").join("\n"));
    }

    if (action === "remove") {
      const name = nameFromArgs();
      const before = groups.length;
      groups = groups.filter(g => g.name.toLowerCase() !== name.toLowerCase());
      if (groups.length === before) return message.reply("❌ এই নামে কোনো tag group নেই।");
      await save();
      return message.reply("🗑️ " + name + " group মুছে ফেলা হয়েছে।");
    }

    if (action === "rename") {
      const raw = args.slice(1).join(" ");
      const parts = raw.split("|").map(x => x.trim());
      if (parts.length !== 2 || !parts[0] || !parts[1])
        return message.reply("ব্যবহার: grouptag rename পুরোনো নাম | নতুন নাম");
      const group = find(parts[0]);
      if (!group) return message.reply("❌ পুরোনো নামের group পাওয়া যায়নি।");
      if (find(parts[1])) return message.reply("❌ নতুন নামটি আগে থেকেই আছে।");
      group.name = parts[1];
      await save();
      return message.reply("✅ " + parts[0] + " → " + parts[1]);
    }

    if (action === "tag") {
      const group = find(nameFromArgs());
      if (!group) return message.reply("❌ এই নামে কোনো tag group নেই।");
      const names = Object.values(group.users || {});
      if (!names.length) return message.reply("এই group-এ কোনো member নেই।");
      return api.sendMessage("📣 " + group.name + ": " + names.map(n => "@" + n).join(" "), threadID);
    }

    return message.reply("Commands: add, del, tag, list, info, rename, remove");
  }
};
