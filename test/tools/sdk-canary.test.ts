import assert from "node:assert/strict";
import { test } from "node:test";
// @ts-expect-error: a plain script without types
import { unpublished } from "../../tools/sdk-canary.mjs";

const tried = ["162 (404)", "161 (404)"];

test("a dev or beta Chrome ahead of stable may have no SDK yet: a warning", () => {
  for (const labels of [["dev"], ["beta"], ["beta", "dev"]]) {
    const r = unpublished(162, labels, 160, tried);
    assert.deepEqual(r.failures, []);
    assert.match(r.warnings[0], /no clank SDK is published for 162 \(404\) or 161 \(404\) yet/);
  }
});

test("no SDK for stable, a shipped Electron or a requested major is a failure", () => {
  for (const labels of [["stable"], ["stable", "beta"], ["Electron 45"], ["dev", "Electron 47"], ["requested"]]) {
    const r = unpublished(162, labels, 160, tried);
    assert.equal(r.failures.length, 1, labels.join());
    assert.deepEqual(r.warnings, []);
  }
});

test("no SDK for a dev Chrome that is not ahead of stable, or with stable unknown, is a failure", () => {
  assert.equal(unpublished(160, ["dev"], 160, tried).failures.length, 1);
  assert.equal(unpublished(162, ["dev"], null, tried).failures.length, 1);
});
