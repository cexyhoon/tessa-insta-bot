"use strict";

const axios = require("axios");
const { getApiConfig, apiHeaders } = require("../utils/hoonApi");

module.exports = {
  config: {
    name: "translate",
    aliases: ["tr"],
    version: "1.1.0",
    author: "Hoon",
    countDown: 3,
    role: 0,
    shortDescription: "Translate text",
    longDescription: "Translate text into another language using Hoon JS API.",
    category: "utility",
    guide: "{pn} <text> [to <language code>]\nExample: {pn} Hello to bn"
  },

  onStart: async function ({ message, args }) {
    const input = args.join(" ").trim();
    const match = input.match(/\s+to\s+([a-z]{2,3}(?:-[a-z0-9]{2,8})?)$/i);
    const target = match ? match[1].toLowerCase() : "bn";
    const sourceText = match ? input.slice(0, match.index).trim() : input;

    if (!sourceText) {
      return message.reply("❌ অনুবাদের জন্য text দিন।\nউদাহরণ: translate Hello to bn");
    }
    if (sourceText.length > 5000) {
      return message.reply("❌ একবারে সর্বোচ্চ ৫,০০০ অক্ষর অনুবাদ করা যাবে।");
    }

    try {
      // Resolve the JS API URL using the shared config helper.
      const apiConfig = await getApiConfig();
      const response = await axios.get(`${apiConfig.js}/api/translate`, {
        params: { text: sourceText, to: target, from: "auto" },
        headers: apiHeaders(),
        timeout: 45000
      });

      const data = response.data || {};
      const translated = data.translated_text || data.translation || data.result;
      if (!(data.success || data.status) || typeof translated !== "string" || !translated.trim()) {
        throw new Error(data.error || data.message || "Translation result পাওয়া যায়নি।");
      }

      const sourceLanguage = data.source_language || data.from || "auto";
      return message.reply(`🌐 Translation (${sourceLanguage} → ${target})\n\n${translated.trim()}`);
    } catch (error) {
      console.error("[TRANSLATE]", error.response?.data || error.message);
      return message.reply("❌ অনুবাদ করতে সমস্যা হয়েছে। API বা নেটওয়ার্কে সমস্যা হতে পারে, কিছুক্ষণ পর আবার চেষ্টা করুন।");
    }
  }
};
