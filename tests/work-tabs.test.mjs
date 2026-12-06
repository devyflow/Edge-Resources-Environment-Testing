import assert from "node:assert/strict";
import test from "node:test";
import { closeFile, openFile, restoreOpenFiles, workHref, workKeyFromPath } from "../lib/work-tabs.ts";

const store = "project:store-intelligence";
const chat = "project:chit-chat-with-food";
const allowed = new Set(["readme", store, chat, "resume", "resume-pdf", "tool:quiet-desktop", "tool:sidecar"]);

test("canonical project links and internal files resolve to distinct documents", () => {
  for (const key of [...allowed, "contact", "activity", "projects", "project:resume", "project:files", "project:json-desk"]) {
    assert.equal(workKeyFromPath(workHref(key)), key);
    assert.equal(workKeyFromPath(workHref(key) + "/"), key);
  }
  assert.equal(workHref(store), "/engineering/store-intelligence");
  for (const path of [workHref(null), "/", "/photography/blue-canopy", "/engineering/files/unknown", "/engineering/files/contact/extra"]) {
    assert.equal(workKeyFromPath(path), null);
  }
});
test("visiting a file twice reuses its tab without changing the order", () => {
  const tabs = openFile(openFile(["readme"], store), chat);
  assert.deepEqual(openFile(tabs, store), ["readme", store, chat]);
});
test("the PDF opens and closes independently of the resume summary", () => {
  const tabs = openFile(["readme", "resume"], "resume-pdf");
  assert.deepEqual(openFile(tabs, "resume-pdf"), ["readme", "resume", "resume-pdf"]);
  assert.deepEqual(restoreOpenFiles(JSON.stringify(tabs), allowed, "readme"), tabs);
  assert.deepEqual(closeFile(tabs, "resume-pdf", "resume-pdf"), { open: ["readme", "resume"], active: "resume" });
});
test("closing the inactive or unknown tab does not switch files", () => {
  const tabs = ["readme", store, chat];
  assert.deepEqual(closeFile(tabs, "readme", chat), { open: [store, chat], active: chat });
  assert.deepEqual(closeFile(tabs, "resume", chat), { open: tabs, active: chat });
});
test("closing the active file selects the right neighbor, then the left, then an empty editor", () => {
  assert.deepEqual(closeFile(["readme", store, chat], store, store), { open: ["readme", chat], active: chat });
  assert.deepEqual(closeFile(["readme", chat], chat, chat), { open: ["readme"], active: "readme" });
  assert.deepEqual(closeFile(["readme"], "readme", "readme"), { open: [], active: null });
});
test("refresh restores order, omits retired CMS entries, and respects the requested URL", () => {
  const raw = JSON.stringify([chat, "tool:json-desk", "project:retired", "readme", chat, null]);
  assert.deepEqual(restoreOpenFiles(raw, allowed, store), [chat, "readme", store]);
  assert.deepEqual(restoreOpenFiles(raw, allowed, "project:retired"), [chat, "readme"]);
  assert.deepEqual(restoreOpenFiles("[]", allowed, null), []);
  assert.deepEqual(restoreOpenFiles("broken", allowed, chat), ["readme", chat]);
  assert.deepEqual(restoreOpenFiles(null, allowed, "readme"), ["readme"]);
});

test("new sessions open Overview and Contact, preserving deep links and closed tabs", () => {
  const files = new Set([...allowed, "contact"]);
  assert.deepEqual(restoreOpenFiles(null, files, "readme"), ["readme", "contact"]);
  assert.deepEqual(restoreOpenFiles(null, files, store), ["readme", "contact", store]);
  assert.deepEqual(restoreOpenFiles('["readme"]', files, "readme"), ["readme"]);
  assert.deepEqual(restoreOpenFiles("[]", files, null), []);
});

test("saved Piksy tool and notes tabs become one file", () => {
  const tabs = JSON.stringify(["readme", "tool:piksy", store, "project:piksy"]);
  assert.deepEqual(restoreOpenFiles(tabs, new Set([...allowed, "project:piksy"]), "project:piksy"), ["readme", "project:piksy", store]);
  assert.deepEqual(restoreOpenFiles(tabs, new Set([...allowed, "tool:piksy"]), "tool:piksy"), ["readme", "tool:piksy", store]);
});
