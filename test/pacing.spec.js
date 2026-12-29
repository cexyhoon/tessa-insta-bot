"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { resolveSendPacing } = require("../bot/pacing");

test("legacy config cannot silently enable the slow send queue", () => {
  const previous = process.env.INSTAGRAM_SEND_PACING;
  delete process.env.INSTAGRAM_SEND_PACING;
  try {
    const pacing = resolveSendPacing({
      sendPacing: {
        enabled: true,
        globalMinGapMs: 800,
        perThreadMinGapMs: 1200,
        jitterMs: 250
      }
    });
    assert.equal(pacing.enabled, false);
    assert.equal(pacing.globalMinGapMs, 0);
    assert.equal(pacing.perThreadMinGapMs, 0);
    assert.equal(pacing.jitterMs, 0);
  } finally {
    if (previous === undefined) delete process.env.INSTAGRAM_SEND_PACING;
    else process.env.INSTAGRAM_SEND_PACING = previous;
  }
});

test("pacing can still be explicitly enabled through the environment", () => {
  const previous = process.env.INSTAGRAM_SEND_PACING;
  process.env.INSTAGRAM_SEND_PACING = "true";
  try {
    const pacing = resolveSendPacing({
      sendPacing: {
        enabled: true,
        globalMinGapMs: 100,
        perThreadMinGapMs: 250,
        jitterMs: 50
      }
    });
    assert.equal(pacing.enabled, true);
    assert.equal(pacing.globalMinGapMs, 100);
    assert.equal(pacing.perThreadMinGapMs, 250);
    assert.equal(pacing.jitterMs, 50);
  } finally {
    if (previous === undefined) delete process.env.INSTAGRAM_SEND_PACING;
    else process.env.INSTAGRAM_SEND_PACING = previous;
  }
});
