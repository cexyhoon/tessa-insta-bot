"use strict";

const axios = require("axios");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { pipeline } = require("stream/promises");

const { getApiConfig, apiHeaders } = require("../utils/hoonApi");

const activeDownloads = new Set();

function extractFacebookLinks(text) {
  const matches = String(text || "").match(
    /https?:\/\/(?:www\.|m\.|web\.)?(?:facebook\.com|fb\.watch)\/[^\s<>"']+/gi
  );

  if (!matches) return [];

  return [...new Set(matches.map(value =>
    value.replace(/[)\]}>,.!?]+$/g, "")
  ))];
}

function isFacebookVideoUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();

    if (
      host !== "facebook.com" &&
      !host.endsWith(".facebook.com") &&
      host !== "fb.watch"
    ) {
      return false;
    }

    return (
      host === "fb.watch" ||
      /\/(?:watch|reel|reels|videos|share\/[rv]|video)\b/i.test(url.pathname) ||
      url.searchParams.has("v")
    );
  } catch {
    return false;
  }
}

async function readStreamError(stream, limit = 12000) {
  const chunks = [];
  let size = 0;

  for await (const chunk of stream) {
    const buffer = Buffer.from(chunk);
    const remaining = limit - size;

    if (remaining <= 0) break;

    chunks.push(buffer.subarray(0, remaining));
    size += Math.min(buffer.length, remaining);

    if (size >= limit) break;
  }

  return Buffer.concat(chunks).toString("utf8").slice(0, 1000);
}

module.exports = {
  config: {
    name: "autofb",
    version: "2.0.0",
    author: "Hoon",
    countDown: 5,
    role: 0,
    shortDescription: "Auto download Facebook videos",
    longDescription:
      "Automatically detects public Facebook video, Reel and supported share links.",
    category: "media",
    guide: "Send a public Facebook video, Reel or supported share link."
  },

  onStart: async function ({ message }) {
    return message.reply(
      "📘 Facebook Auto Downloader চালু আছে!\n\n" +
      "যেকোনো public Facebook video/Reel link পাঠাও।"
    );
  },

  onChat: async function ({ message, event }) {
    const links = extractFacebookLinks(event.body || "").filter(
      isFacebookVideoUrl
    );

    if (!links.length) return;

    for (const link of links) {
      if (activeDownloads.has(link)) continue;
      activeDownloads.add(link);

      let tempPath = null;

      try {
        const { python: apiBase } = await getApiConfig();

        if (!apiBase) {
          throw new Error("Hoon Python API URL পাওয়া যায়নি।");
        }

        console.log("[AutoFB] Downloading through Hoon API:", link);

        const response = await axios.get(
          apiBase + "/api/facebook/download",
          {
            params: { url: link },
            responseType: "stream",
            timeout: 10 * 60 * 1000,
            maxRedirects: 10,
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
                "AppleWebKit/537.36 (KHTML, like Gecko) " +
                "Chrome/140.0.0.0 Safari/537.36",
              Accept: "video/*,application/octet-stream,*/*",
              ...apiHeaders()
            },
            validateStatus: status => status >= 200 && status < 300
          }
        );

        const contentType = String(
          response.headers["content-type"] || ""
        ).toLowerCase();

        if (
          !contentType.includes("video/") &&
          !contentType.includes("application/octet-stream") &&
          !contentType.includes("application/mp4")
        ) {
          const detail = await readStreamError(response.data);
          throw new Error(
            "Facebook API video দেয়নি (" +
            (contentType || "unknown") +
            "): " +
            detail
          );
        }

        tempPath = path.join(
          os.tmpdir(),
          "autofb_" +
            Date.now() +
            "_" +
            Math.random().toString(36).slice(2, 9) +
            ".mp4"
        );

        await pipeline(
          response.data,
          fs.createWriteStream(tempPath)
        );

        if (
          !fs.existsSync(tempPath) ||
          fs.statSync(tempPath).size < 1024
        ) {
          throw new Error("Facebook API থেকে valid video file পাওয়া যায়নি।");
        }

        await message.reply({
          body:
            "🚀 𝗧𝗘𝗦𝗦𝗔 𝗕𝗢𝗧 𝗔𝘂𝘁𝗼-𝗗𝗼𝘄𝗻𝗹𝗼𝗮𝗱𝗲𝗿\n\n" +
            "✅ Facebook ভিডিও সফলভাবে ডাউনলোড হয়েছে!\n\n" +
            "━━━━━━━━━━━━━━━━━━\n" +
            "💙 Powered By TESSA INSTAGRAM",
          attachment: fs.createReadStream(tempPath)
        });

        console.log(
          "[AutoFB] Video sent:",
          fs.statSync(tempPath).size,
          "bytes"
        );

        const fileToDelete = tempPath;
        tempPath = null;

        setTimeout(() => {
          try {
            if (fs.existsSync(fileToDelete)) {
              fs.unlinkSync(fileToDelete);
            }
          } catch (error) {
            console.error("[AutoFB] Temp cleanup error:", error.message);
          }
        }, 60000);
      } catch (error) {
        console.error("[AutoFB] Download failed:", {
          message: error.message,
          status: error.response?.status,
          data: error.response?.data
        });
      } finally {
        if (tempPath && fs.existsSync(tempPath)) {
          try {
            fs.unlinkSync(tempPath);
          } catch {}
        }

        activeDownloads.delete(link);
      }
    }
  }
};
