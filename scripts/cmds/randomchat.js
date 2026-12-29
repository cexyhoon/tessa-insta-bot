"use strict";

const WAIT_TIMEOUT_MS = 30 * 60 * 1000;

async function getThread(threadsData, threadID) {
  return await threadsData.get(String(threadID)) || await threadsData.create(String(threadID));
}

module.exports = {
  config: {
    name: "randomchat",
    aliases: ["rchat"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 0,
    shortDescription: "Opt-in anonymous Instagram DM matching",
    longDescription: "Match two users who both opt in and relay text messages without revealing their Instagram IDs.",
    category: "communication",
    guide: "{pn} start | {pn} stop | {pn} status"
  },

  onStart: async function ({ args, event, message, api, threadsData }) {
    const threadID = String(event.threadID);
    const userID = String(event.senderID || event.userID || event.author || "");
    const current = await getThread(threadsData, threadID);
    if (!userID || current.isGroup === true) {
      return message.reply("❌ Random chat শুধু ব্যক্তিগত Instagram DM-এ ব্যবহার করা যাবে।");
    }

    const action = String(args[0] || "start").toLowerCase();
    const state = current.data?.randomChat || {};

    if (action === "status") {
      return message.reply(state.status === "paired"
        ? "💬 আপনি একজন random user-এর সঙ্গে connected আছেন। বন্ধ করতে: randomchat stop"
        : state.status === "waiting"
          ? "⏳ আপনাকে match-এর জন্য queue-তে রাখা হয়েছে।"
          : "আপনি এখন random chat-এ নেই। শুরু করতে: randomchat start");
    }

    if (["stop", "end", "leave"].includes(action)) {
      if (state.status === "paired" && state.peerThreadID) {
        try {
          const peer = await getThread(threadsData, state.peerThreadID);
          await threadsData.set(String(state.peerThreadID), { status: "idle" }, "data.randomChat");
          await api.sendMessage("👋 অপর প্রান্তের user random chat বন্ধ করেছেন। নতুন match পেতে randomchat start লিখুন।", String(state.peerThreadID));
        } catch (error) {
          console.warn("[RANDOMCHAT] Peer stop notice failed:", error?.message || error);
        }
      }
      await threadsData.set(threadID, { status: "idle" }, "data.randomChat");
      return message.reply("✅ Random chat বন্ধ হয়েছে।");
    }

    if (!["start", "find", ""].includes(action)) {
      return message.reply("ব্যবহার: randomchat start | randomchat stop | randomchat status");
    }
    if (state.status === "paired") return message.reply("আপনি ইতিমধ্যে একজনের সঙ্গে connected আছেন। বন্ধ করতে randomchat stop লিখুন।");
    if (state.status === "waiting" && now - Number(state.waitingAt || 0) <= WAIT_TIMEOUT_MS) return message.reply("⏳ আপনি আগেই match queue-তে আছেন।");
    if (state.status === "waiting") await threadsData.set(threadID, { status: "idle" }, "data.randomChat");

    const all = await threadsData.getAll();
    const now = Date.now();
    const waiting = (Array.isArray(all) ? all : []).find(item => {
      if (!item?.threadID || String(item.threadID) === threadID || item.isGroup === true) return false;
      const candidate = item.data?.randomChat;
      return candidate?.status === "waiting" && now - Number(candidate.waitingAt || 0) <= WAIT_TIMEOUT_MS;
    });

    if (!waiting) {
      await threadsData.set(threadID, { status: "waiting", waitingAt: now, userID }, "data.randomChat");
      return message.reply("🔎 Random chat queue-তে যোগ করা হয়েছে। অন্য user যোগ দিলে match হবে। বন্ধ করতে randomchat stop লিখুন।");
    }

    const peerThreadID = String(waiting.threadID);
    const peerUserID = String(waiting.data.randomChat.userID || "");
    await threadsData.set(threadID, {
      status: "paired", peerThreadID, peerUserID, pairedAt: now
    }, "data.randomChat");
    await threadsData.set(peerThreadID, {
      status: "paired", peerThreadID: threadID, peerUserID: userID, pairedAt: now
    }, "data.randomChat");

    await Promise.allSettled([
      api.sendMessage("✅ Random chat match পাওয়া গেছে! এখন text message পাঠাতে পারবেন। পরিচয় বা ব্যক্তিগত তথ্য শেয়ার করবেন কি না, সতর্ক থাকুন। বন্ধ করতে randomchat stop লিখুন।", threadID),
      api.sendMessage("✅ Random chat match পাওয়া গেছে! এখন text message পাঠাতে পারবেন। পরিচয় বা ব্যক্তিগত তথ্য শেয়ার করবেন কি না, সতর্ক থাকুন। বন্ধ করতে randomchat stop লিখুন।", peerThreadID)
    ]);
    return message.reply("🎉 Match পাওয়া গেছে! কথা বলা শুরু করুন।");
  },

  onChat: async function ({ event, api, threadsData, prefix }) {
    const body = String(event.body || "").trim();
    if (!body || body.startsWith(prefix || ".")) return;
    const firstWord = body.split(/\\s+/)[0].toLowerCase();
    if (["randomchat", "rchat"].includes(firstWord)) return;
    const threadID = String(event.threadID);
    const current = await threadsData.get(threadID);
    const state = current?.data?.randomChat;
    if (state?.status !== "paired" || !state.peerThreadID) return;

    try {
      await api.sendMessage("💬 " + body.slice(0, 4000), String(state.peerThreadID));
    } catch (error) {
      console.error("[RANDOMCHAT] Relay failed:", error?.message || error);
      await threadsData.set(threadID, { status: "idle" }, "data.randomChat");
      return api.sendMessage("⚠️ Message পাঠানো যায়নি। আপনার random chat বন্ধ করা হয়েছে।", threadID);
    }
  }
};
