"use strict";

const { getStreamFromURL } = global.utils;

module.exports = {
  config: {
    name: "igpic",
    aliases: ["coverpic", "cvpic", "igavatar"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 0,
    shortDescription: "Show an Instagram profile picture",
    longDescription: "Fetch and send the selected Instagram user's profile picture; Instagram does not provide Facebook-style cover photos.",
    category: "user",
    guide: "{pn} [username | userID | reply]"
  },

  onStart: async function ({ api, args, event, message }) {
    const target = String(
      event.messageReply?.senderID ||
      Object.keys(event.mentions || {})[0] ||
      args[0] ||
      event.senderID ||
      event.userID ||
      ""
    ).replace(/^@/, "");
    if (!target) return message.reply("ব্যবহার: igpic <username বা userID>");

    try {
      let result;
      if (typeof api.getProfilePictureV2 === "function") {
        result = await api.getProfilePictureV2(target, { size: 640 });
      } else if (typeof api.getProfilePicture === "function") {
        result = await api.getProfilePicture(target, { size: 640 });
      } else {
        return message.reply("❌ এই API version-এ profile picture lookup method নেই।");
      }
      const url = typeof result === "string" ? result : result?.hd || result?.url || result?.thumb;
      if (!url || !/^https:\/\//i.test(url)) return message.reply("❌ Profile picture URL পাওয়া যায়নি।");
      const attachment = await getStreamFromURL(url);
      return message.reply({ body: "📷 Instagram profile picture — " + target, attachment });
    } catch (error) {
      console.error("[IGPIC]", error?.message || error);
      return message.reply("❌ Profile picture পাঠানো যায়নি: " + String(error?.message || error).slice(0, 250));
    }
  }
};
