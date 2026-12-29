"use strict";
const randomchat = require("./randomchat");
module.exports = {
  config: {
    name: "trypair",
    aliases: ["tp"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 0,
    shortDescription: "Find a random Instagram DM chat partner",
    longDescription: "The Facebook group-pair feature is adapted to consent-based 1:1 Instagram DM matching.",
    category: "fun",
    guide: "{pn} | {pn} stop | {pn} status"
  },
  onStart: async function (params) {
    return randomchat.onStart({ ...params, args: params.args?.length ? params.args : ["start"] });
  }
};
