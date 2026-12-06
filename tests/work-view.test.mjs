import assert from "node:assert/strict";
import test from "node:test";
import { chooseWorkView, workPageLink } from "../lib/work-view.ts";

test("IDE is the default; saved views and explicit deep links are respected", () => {
  assert.equal(chooseWorkView(null, null), "ide");
  assert.equal(chooseWorkView("terminal", "unknown"), "ide");
  assert.equal(chooseWorkView(null, "reading"), "reading");
  assert.equal(chooseWorkView("ide", "reading"), "ide");
  assert.equal(chooseWorkView("reading", "ide"), "reading");
});

test("copied Reading links preserve the active document and section", () => {
  const start = new URL("https://example.com/engineering/nyc-mobility-atlas?terminal=open#screenshots");
  assert.equal(workPageLink(start, "reading"), "https://example.com/engineering/nyc-mobility-atlas?view=reading#screenshots");
  assert.equal(workPageLink(new URL(workPageLink(start, "reading")), "ide"), "https://example.com/engineering/nyc-mobility-atlas#screenshots");
});
