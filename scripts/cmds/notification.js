"use strict";

// Compatibility entry for the Facebook bot's old "notification" command.
// The shared implementation broadcasts only to saved Instagram DM threads.
const notice = require("./notice");

module.exports = {
  ...notice,
  config: {
    ...notice.config,
    name: "notification",
    aliases: ["notify", "noti"],
    shortDescription: "Broadcast an admin notification to saved Instagram DMs"
  }
};
