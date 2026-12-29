"use strict";
const ban = require("./ban");
module.exports = {
  ...ban,
  config: {
    ...ban.config,
    name: "ownban",
    aliases: [],
    role: 4,
    shortDescription: "Developer-only bot-wide user ban management"
  }
};
