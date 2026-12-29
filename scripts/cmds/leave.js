"use strict";
const out = require("./out");
module.exports = {
  ...out,
  config: {
    ...out.config,
    name: "leave",
    aliases: ["hidechat"],
    shortDescription: "Hide the current Instagram DM thread"
  }
};
