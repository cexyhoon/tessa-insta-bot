"use strict";

const callad = require("./callad");

module.exports = {
  ...callad,
  config: {
    ...callad.config,
    name: "supportgc",
    aliases: ["support", "helpadmin"],
    shortDescription: "Contact bot support admins through Instagram DM",
    longDescription: "Instagram does not support the Facebook support-group join flow; this forwards a support request to configured bot admins."
  },

  onStart: async function (params) {
    const args = params.args?.length ? params.args : ["Support request: please contact me and help with my issue."];
    return callad.onStart({ ...params, args });
  }
};
