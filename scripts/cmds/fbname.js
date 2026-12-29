"use strict";

module.exports = {
  config: {
    name: "iginfo",
    aliases: ["fbname", "profileinfo"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 0,
    shortDescription: "Show an Instagram profile summary",
    longDescription: "Look up a profile by username, reply, mention, or Instagram user ID.",
    category: "user",
    guide: "{pn} [username | userID | reply]"
  },

  onStart: async function ({ api, args, event, message }) {
    let target = String(
      event.messageReply?.senderID ||
      Object.keys(event.mentions || {})[0] ||
      args[0] ||
      event.senderID ||
      event.userID ||
      ""
    );
    if (!target) return message.reply("ব্যবহার: iginfo <Instagram username বা userID>");
    target = target.replace(/^@/, "");

    try {
      let profile;
      if (typeof api.getUserProfile === "function") {
        profile = await api.getUserProfile(target);
      } else if (typeof api.getUserInfoV2 === "function") {
        const result = await api.getUserInfoV2(target);
        profile = result?.[target] || result;
      } else {
        return message.reply("❌ এই API version-এ Instagram profile lookup method নেই।");
      }
      if (!profile) return message.reply("❌ Instagram profile পাওয়া যায়নি.");

      const username = profile.username || profile.userName || target;
      const fullName = profile.full_name || profile.fullName || profile.name || "Not available";
      const lines = [
        "📷 INSTAGRAM PROFILE",
        "👤 Name: " + fullName,
        "🔖 Username: @" + String(username).replace(/^@/, ""),
        "🆔 User ID: " + (profile.id || profile.pk || target),
        "👥 Followers: " + (profile.followerCount ?? profile.follower_count ?? "N/A"),
        "➡️ Following: " + (profile.followingCount ?? profile.following_count ?? "N/A"),
        "🎞️ Posts: " + (profile.mediaCount ?? profile.media_count ?? "N/A"),
        "☑️ Verified: " + (profile.isVerified ?? profile.is_verified ? "Yes" : "No"),
        "🔒 Private: " + (profile.isPrivate ?? profile.is_private ? "Yes" : "No"),
        "📝 Bio: " + (profile.biography || profile.bio || "—")
      ];
      return message.reply(lines.join("\n"));
    } catch (error) {
      console.error("[IGINFO]", error?.message || error);
      return message.reply("❌ Instagram profile lookup failed: " + String(error?.message || error).slice(0, 250));
    }
  }
};
