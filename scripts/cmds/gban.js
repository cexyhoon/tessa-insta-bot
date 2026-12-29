"use strict";
const ban = require("./ban");
module.exports = {
  ...ban,
  config: {
    ...ban.config,
    name: "gban",
    aliases: [],
    role: 5,
    shortDescription: "Owner-only global bot ban management"
  }
};
