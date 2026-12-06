import assert from "node:assert/strict";
import test from "node:test";
import { searchWorkCommands, workCommands } from "../lib/work-commands.ts";

const files = [
  { key: "readme", label: "Overview", filename: "README.md", kind: "profile" },
  { key: "resume", label: "R\u00e9sum\u00e9", filename: "resume.md", kind: "profile" },
  { key: "resume-pdf", label: "Full r\u00e9sum\u00e9 (PDF)", filename: "resume.pdf", kind: "profile" },
  { key: "projects", label: "Selected work", filename: "projects.md", kind: "index" },
  { key: "project:store-intelligence", label: "Store Intelligence", filename: "store-intelligence.md", kind: "project" },
  { key: "tool:quiet-desktop", label: "Quiet Desktop", filename: "quiet-desktop.tool", kind: "tool" },
  { key: "tool:sidecar", label: "Sidecar", filename: "sidecar.tool", kind: "tool" },
];
const commands = workCommands(files);
const matches = query => searchWorkCommands(commands, query).map(result => result.id);

test("the palette contains only files in the live Work catalog, plus README sections", () => {
  assert.deepEqual(commands.map(result => result.id), [
    "resume-pdf", "project:store-intelligence", "about-me", "projects", "readme", "resume",
    "work-toolkit", "work-achievements", "tool:quiet-desktop", "tool:sidecar",
  ]);
  assert.equal(commands.find(result => result.id === "about-me").file.key, "readme");
  assert.ok(!workCommands(files.slice(1)).some(result => result.section));
});

test("search accepts filenames, command prefixes, and unaccented aliases", () => {
  assert.deepEqual(matches(">  open   RESUME"), ["resume-pdf", "resume"]);
  assert.deepEqual(matches("r\u00e9sum\u00e9 pdf"), ["resume-pdf"]);
  assert.deepEqual(matches("about me"), ["about-me"]);
  assert.deepEqual(matches("stack"), ["work-toolkit"]);
  assert.deepEqual(matches("awards"), ["work-achievements"]);
  assert.deepEqual(matches("projects"), ["project:store-intelligence", "projects"]);
  assert.deepEqual(matches("quiet-desktop.tool"), ["tool:quiet-desktop"]);
  assert.deepEqual(matches("sidecar"), ["tool:sidecar"]);
  assert.deepEqual(matches("json-desk.tool"), []);
  assert.deepEqual(matches("no such command"), []);
});
