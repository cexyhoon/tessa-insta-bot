"use strict";

const fs = require("fs");
const path = require("path");
const axios = require("axios");
const { getApiConfig, apiHeaders } = require("../utils/hoonApi");

module.exports = {
  config: {
    name: "fbcover",
    version: "2.0.0",
    author: "Hoon",
    countDown: 5,
    role: 0,
    shortDescription: "Create a Facebook cover image",
    longDescription: "Generate a custom Facebook cover through the Hoon GFX API and send it in Instagram DM.",
    category: "image",
    guide: "{pn} name | subname | email | phone | team | uid | template"
  },

  onStart: async function ({ message, event }) {
    const body = String(event.body || "");
    const input = body.slice(body.indexOf(" ") + 1).split("|").map(x => x.trim());
    if (input.length < 7 || !input[0]) {
      return message.reply(
        "❌ ব্যবহার: fbcover name | subname | email | phone | team | uid | template\n" +
        "Template: 1–16"
      );
    }

    const [name, subname, email, phone, team, uid, template] = input;
    if (!/^\d{1,2}$/.test(template) || Number(template) < 1 || Number(template) > 16) {
      return message.reply("❌ Template নম্বর 1 থেকে 16-এর মধ্যে দিন।");
    }

    let outputPath;
    try {
      await message.reply("⏳ Facebook cover তৈরি হচ্ছে...");
      const { js: base } = await getApiConfig();
      const url = base.replace(/\/+$/, "") + "/api/fbcover";
      const response = await axios.get(url, {
        params: { name, subname, email, phone, team, uid, template },
        responseType: "arraybuffer",
        timeout: 60000,
        maxContentLength: 15 * 1024 * 1024,
        maxBodyLength: 15 * 1024 * 1024,
        headers: { ...apiHeaders(), Accept: "image/png" }
      });

      const contentType = String(response.headers["content-type"] || "");
      if (!contentType.includes("image")) {
        let detail = "GFX API থেকে valid image পাওয়া যায়নি।";
        try {
          const json = JSON.parse(Buffer.from(response.data).toString("utf8"));
          detail = json.message || json.error || detail;
        } catch (_) {}
        throw new Error(detail);
      }

      const cache = path.join(__dirname, "cache");
      fs.mkdirSync(cache, { recursive: true });
      outputPath = path.join(cache, "fbcover_" + Date.now() + ".png");
      fs.writeFileSync(outputPath, Buffer.from(response.data));
      return message.reply({
        body: "🖼️ Facebook Cover Ready!\n🎨 Template: " + template + "\n👤 Name: " + name,
        attachment: fs.createReadStream(outputPath)
      });
    } catch (error) {
      console.error("[FBCOVER]", error?.message || error);
      return message.reply("❌ Cover তৈরি করা যায়নি: " + String(error?.message || error));
    } finally {
      if (outputPath) {
        try { fs.unlinkSync(outputPath); } catch (_) {}
      }
    }
  }
};
