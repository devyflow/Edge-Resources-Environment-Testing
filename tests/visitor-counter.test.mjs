import assert from "node:assert/strict";
import test from "node:test";
import { displayTotal, isVisitorCount, ordinalSuffix, visitorId } from "../lib/visitor-counter.ts";

test("counter responses are integers at or above the public starting number", () => {
  for (const value of [null, "3333", 3332, 3333.5, Infinity, Number.MAX_SAFE_INTEGER + 1]) assert.equal(isVisitorCount(value), false);
  assert.equal(isVisitorCount(3333), true);
  assert.equal(isVisitorCount(3440), true);
});

test("personal greetings use English ordinals, including teen exceptions", () => {
  for (const [number, ordinal] of [[3333,"3,333rd"],[3334,"3,334th"],[3411,"3,411th"],[3412,"3,412th"],[3413,"3,413th"],[3421,"3,421st"],[3422,"3,422nd"]])
    assert.equal(`${number.toLocaleString("en-US")}${ordinalSuffix(number)}`, ordinal);
});

test("the first counted browser sees the starting number; later browsers add one", () => {
  assert.equal(displayTotal(0), 3333);
  assert.equal(displayTotal(1), 3333);
  assert.equal(displayTotal(2), 3334);
  assert.equal(displayTotal(100), 3432);
});

test("only anonymous random browser identifiers can register", () => {
  assert.equal(visitorId(crypto.randomUUID()), true);
  for (const value of [null, "", 1, "visitor", "3333", "11111111-1111-1111-8111-111111111111"])
    assert.equal(visitorId(value), false);
});
