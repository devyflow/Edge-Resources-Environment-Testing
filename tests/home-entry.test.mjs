import assert from "node:assert/strict";
import test from "node:test";
import { initialHomeExperience, shutterEntryEnabled } from "../lib/home-content.ts";

test("Work is the default landing unless studio content explicitly enables the shutter", () => {
  assert.equal(shutterEntryEnabled(), false);
  assert.equal(shutterEntryEnabled({}), false);
  assert.equal(shutterEntryEnabled(initialHomeExperience()), false);
  assert.equal(shutterEntryEnabled({ shutterEntryEnabled: true }), true);
  assert.equal(shutterEntryEnabled({ shutterEntryEnabled: "true" }), false);
});
