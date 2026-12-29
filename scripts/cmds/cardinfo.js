"use strict";

const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "igcard",
    aliases: ["cardinfo"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 10,
    role: 0,
    shortDescription: "Generate an Instagram profile information card",
    longDescription: "Create a visual card using public Instagram profile fields and the user's profile picture.",
    category: "image",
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
    if (!target) return message.reply("ব্যবহার: igcard <username বা userID>");

    let outputPath;
    try {
      const profile = typeof api.getUserProfile === "function"
        ? await api.getUserProfile(target)
        : (await api.getUserInfoV2(target))?.[target];
      if (!profile) return message.reply("❌ Instagram profile পাওয়া যায়নি।");

      const picture = await api.getProfilePictureV2(String(profile.id || target), { size: 640 });
      const pictureUrl = typeof picture === "string" ? picture : picture?.hd || picture?.url || picture?.thumb;
      let avatar;
      if (pictureUrl) {
        try { avatar = await loadImage(pictureUrl); } catch (_) {}
      }

      const canvas = createCanvas(1000, 560);
      const ctx = canvas.getContext("2d");
      const gradient = ctx.createLinearGradient(0, 0, 1000, 560);
      gradient.addColorStop(0, "#111827");
      gradient.addColorStop(1, "#312e81");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1000, 560);

      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.beginPath();
      ctx.roundRect(35, 35, 930, 490, 32);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(180, 180, 105, 0, Math.PI * 2);
      ctx.clip();
      if (avatar) ctx.drawImage(avatar, 75, 75, 210, 210);
      else {
        ctx.fillStyle = "#64748b";
        ctx.fillRect(75, 75, 210, 210);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 90px Arial";
        ctx.textAlign = "center";
        ctx.fillText("IG", 180, 210);
      }
      ctx.restore();

      const name = String(profile.full_name || profile.fullName || profile.name || "Instagram User");
      const username = String(profile.username || target).replace(/^@/, "");
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "left";
      ctx.font = "bold 42px Arial";
      ctx.fillText(name.slice(0, 28), 330, 145);
      ctx.fillStyle = "#c4b5fd";
      ctx.font = "28px Arial";
      ctx.fillText("@" + username.slice(0, 32), 330, 190);

      const stats = [
        ["FOLLOWERS", profile.followerCount ?? profile.follower_count ?? "N/A"],
        ["FOLLOWING", profile.followingCount ?? profile.following_count ?? "N/A"],
        ["POSTS", profile.mediaCount ?? profile.media_count ?? "N/A"]
      ];
      stats.forEach((item, index) => {
        const x = 90 + index * 290;
        ctx.fillStyle = "#a5b4fc";
        ctx.font = "bold 18px Arial";
        ctx.fillText(item[0], x, 365);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 34px Arial";
        ctx.fillText(String(item[1]), x, 410);
      });

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "22px Arial";
      const bio = String(profile.biography || profile.bio || "No bio available").replace(/\s+/g, " ");
      ctx.fillText(bio.slice(0, 70), 90, 470);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "16px Arial";
      ctx.fillText("Verified: " + ((profile.isVerified ?? profile.is_verified) ? "Yes" : "No") + "   •   Private: " + ((profile.isPrivate ?? profile.is_private) ? "Yes" : "No"), 90, 500);

      const cache = path.join(__dirname, "cache");
      fs.mkdirSync(cache, { recursive: true });
      outputPath = path.join(cache, "igcard_" + Date.now() + ".png");
      fs.writeFileSync(outputPath, canvas.toBuffer("image/png"));
      return await message.reply({
        body: "📷 Instagram profile card — @" + username,
        attachment: fs.createReadStream(outputPath)
      });
    } catch (error) {
      console.error("[IGCARD]", error?.message || error);
      return message.reply("❌ Profile card তৈরি করা যায়নি: " + String(error?.message || error).slice(0, 250));
    } finally {
      if (outputPath) {
        try { fs.unlinkSync(outputPath); } catch (_) {}
      }
    }
  }
};
