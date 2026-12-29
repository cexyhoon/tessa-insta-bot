// The package paces every outbound send (antiSuspension) so a personal account
// does not look scripted: a per-thread gap plus jitter, serialized across all
// sends. Its global queue can turn those small gaps into a long reply backlog.
// Keep the fast profile as the default; opt into pacing only when explicitly
// requested with INSTAGRAM_SEND_PACING=true in the runtime environment.
//
// This only produces the package's documented `sendPacing` option — no client
// internals are patched.

const DEFAULTS = Object.freeze({
  enabled: false,
  globalMinGapMs: 0,
  perThreadMinGapMs: 0,
  jitterMs: 0,
  warmupHourlyCap: 1e9,
  normalHourlyCap: 1e9,
  dailyCap: 1e9,
  overCapGapMs: 0
});

const NUMERIC_KEYS = [
  "globalMinGapMs",
  "perThreadMinGapMs",
  "jitterMs",
  "warmupWindowMs",
  "warmupHourlyCap",
  "normalHourlyCap",
  "dailyCap",
  "overCapGapMs"
];

function resolveSendPacing(config) {
  const cfg = (config && config.sendPacing) || {};
  const resolved = { ...DEFAULTS };

  // Config files may contain old pacing values. Do not silently re-enable a
  // slow global send queue from stale config; make the opt-in explicit.
  const enabled = process.env.INSTAGRAM_SEND_PACING === "true" && cfg.enabled !== false;
  if (!enabled) return resolved;

  resolved.enabled = true;
  for (const key of NUMERIC_KEYS) {
    const value = Number(cfg[key]);
    if (Number.isFinite(value) && value >= 0) resolved[key] = value;
  }
  return resolved;
}

module.exports = { resolveSendPacing, NUMERIC_KEYS };
