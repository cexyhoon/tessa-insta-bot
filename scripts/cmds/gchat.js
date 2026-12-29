"use strict";
const randomchat = require("./randomchat");
module.exports = {
  config: {
    name: "gchat",
    aliases: ["gchatdm"],
    version: "2.0.0",
    author: "Hoon / Instagram port",
    countDown: 5,
    role: 0,
    shortDescription: "Start an anonymous Instagram DM chat bridge",
    longDescription: "Instagram does not expose Facebook group-to-group chat; this command starts the supported opt-in DM-to-DM random chat instead.",
    category: "communication",
    guide: "{pn} start | {pn} stop | {pn} status"
  },
  onStart: async function (params) {
    return randomchat.onStart({ ...params, args: params.args?.length ? params.args : ["start"] });
  }
};
