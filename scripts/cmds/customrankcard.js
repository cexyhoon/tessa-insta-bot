"use strict";

const COLOR_KEYS = {
  maincolor: "mainColor",
  subcolor: "subColor",
  accentcolor: "accentColor",
  rankcolor: "rankColor",
  textcolor: "textColor"
};

module.exports = {
  config: {
    name: "customrankcard",
    aliases: ["crc", "customrank"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 0,
    shortDescription: "Customize rank card colors for this Instagram DM",
    longDescription: "Set simple hex colors used by the Instagram rank card renderer.",
    category: "rank",
    guide: "{pn} maincolor #112233 | subcolor #223344 | accentcolor #00ddee | rankcolor #ff0066 | textcolor #ffffff | reset"
  },

  onStart: async function ({ args, event, message, threadsData }) {
    const key = String(args[0] || "").toLowerCase();
    const current = await threadsData.get(event.threadID, "data.customRankCard", {}) || {};
    if (key === "reset") {
      await threadsData.set(event.threadID, {}, "data.customRankCard");
      return message.reply("✅ Rank card colors reset হয়েছে।");
    }
    if (!COLOR_KEYS[key]) {
      return message.reply("ব্যবহার:\ncustomrankcard maincolor #112233\ncustomrankcard subcolor #223344\ncustomrankcard accentcolor #00ddee\ncustomrankcard rankcolor #ff0066\ncustomrankcard textcolor #ffffff\ncustomrankcard reset");
    }
    const value = String(args[1] || "").trim();
    if (!/^#[0-9a-f]{6}$/i.test(value)) return message.reply("❌ Valid 6-digit hex color দিন, যেমন #00DDEE।");
    current[COLOR_KEYS[key]] = value;
    await threadsData.set(event.threadID, current, "data.customRankCard");
    return message.reply("✅ Rank card color updated. Preview দেখতে rank command চালান।");
  }
};
