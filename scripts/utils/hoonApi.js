"use strict";

const axios = require("axios");

const API_URL_CONFIG =
  "https://raw.githubusercontent.com/cexyhoon/HOON/main/apiUrl.json";

const API_KEY =
  process.env.HOON_API_KEY ||
  process.env.API_KEY ||
  "rakib69";

const API_CONFIG_CACHE_MS = 5 * 60 * 1000;

let cachedConfig = null;
let cacheExpiresAt = 0;
let configRequest = null;

function normalizeBaseUrl(value, name) {
  if (typeof value !== "string" || !/^https?:\\/\\//i.test(value.trim())) {
    throw new Error(`Invalid "${name}" API URL in apiUrl.json.`);
  }

  return value.trim().replace(/\\/+$/, "");
}

async function getApiConfig(options = {}) {
  const forceRefresh = options.forceRefresh === true;

  if (!forceRefresh && cachedConfig && Date.now() < cacheExpiresAt) {
    return cachedConfig;
  }

  if (configRequest) return configRequest;

  configRequest = axios
    .get(API_URL_CONFIG, {
      timeout: 15000,
      headers: {
        Accept: "application/json",
        "Cache-Control": "no-cache"
      }
    })
    .then(response => {
      const config = Object.freeze({
        python: normalizeBaseUrl(response.data?.python, "python"),
        js: normalizeBaseUrl(response.data?.js, "js")
      });

      cachedConfig = config;
      cacheExpiresAt = Date.now() + API_CONFIG_CACHE_MS;
      console.log("[HOON API] Shared JS/Python API config loaded.");

      return config;
    })
    .catch(error => {
      if (cachedConfig) {
        console.warn(
          "[HOON API] Config refresh failed; using last valid config:",
          error.message
        );
        return cachedConfig;
      }

      throw new Error(`Could not load shared HOON API URLs: ${error.message}`);
    })
    .finally(() => {
      configRequest = null;
    });

  return configRequest;
}

function apiHeaders(extra = {}) {
  return {
    ...extra,
    "X-API-Key": API_KEY
  };
}

module.exports = {
  API_URL_CONFIG,
  getApiConfig,
  apiHeaders
};
