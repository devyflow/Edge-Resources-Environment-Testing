import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { engineeringExperience, expectedGraduation, initialEngineeringContent, normalizeEngineering, normalizeWorkPortrait, piksyScreenshots, validateEngineering } from "../lib/engineering-content.ts";

test("Engineering defaults to dark after the theme update without removing the light option", () => {
  const defaults = initialEngineeringContent();
  assert.equal(defaults.defaultTheme, "dark");
  assert.equal(normalizeEngineering({ ...defaults, schemaVersion: 6, defaultTheme: "light" }).defaultTheme, "dark");
  assert.equal(normalizeEngineering({ ...defaults, defaultTheme: "light" }).defaultTheme, "light");
});
import { desktopDownloads, desktopToolScreenshots, phonePreviews, projectScreenshots } from "../lib/work-media.ts";

test("the bundled Work portrait is the default and does not change the cover settings", () => {
  const content = initialEngineeringContent();
  const portrait = content.homepage.workPortrait;
  assert.equal(portrait, "/devyanshu-work-portrait-boat.webp");
  assert.ok(existsSync(new URL(`../public${portrait}`, import.meta.url)));
  assert.equal(normalizeEngineering(content).homepage.workPortrait, portrait);
  for (const workPortrait of ["/devyanshu-work-portrait.webp", "/devyanshu-work-portrait-original.webp"]) {
    const previous = { ...content, homepage: { ...content.homepage, workPortrait } };
    assert.equal(normalizeEngineering(previous).homepage.workPortrait, portrait);
  }
  const legacy = { ...content, schemaVersion: 5, homepage: { ...content.homepage, workPortrait: "" } };
  assert.equal(normalizeEngineering(legacy).homepage.workPortrait, portrait);
  const url = "https://example.supabase.co/storage/v1/object/public/portfolio-assets/profile/work-portrait.jpg";
  const saved = normalizeEngineering({ ...legacy, homepage: { ...legacy.homepage, workPortrait: url } });
  assert.equal(saved.homepage.workPortrait, url);
  assert.equal(saved.homepage.bannerPhotoSlug, content.homepage.bannerPhotoSlug);
  assert.equal(normalizeEngineering({ ...saved, homepage: { ...saved.homepage, workPortrait: "" } }).homepage.workPortrait, "");
});

test("Work portrait accepts uploaded JPEG data and HTTPS storage, not unsafe or oversized values", () => {
  assert.equal(normalizeWorkPortrait("data:image/jpeg;base64,/9j/"), "data:image/jpeg;base64,/9j/");
  for (const input of [undefined, {}, "javascript:alert(1)", "https://name:password@example.com/a.jpg", "//example.com/a.jpg", "/api/admin",
    "data:image/svg+xml,<svg/>", "data:image/jpeg;base64," + "a".repeat(1_000_000)]) {
    assert.equal(normalizeWorkPortrait(input), "");
  }
});

const defaults = initialEngineeringContent();
test("resume defaults update previous experience without overwriting edited content", () => {
  assert.equal(expectedGraduation, "April 2027");
  assert.deepEqual(defaults.experience, engineeringExperience);
  const prior = { ...defaults, schemaVersion: 8, experience: { ...defaults.experience, details: [
    "Develop Java and Python API endpoints with SQL for a factory energy-analysis platform.",
    "Build APIs for consumption analysis, waste identification, energy-cost calculations, and efficiency recommendations."
  ] } };
  assert.deepEqual(normalizeEngineering(prior).experience, engineeringExperience);
  const edited = { ...prior, experience: { ...prior.experience, details: ["My own experience"] } };
  assert.deepEqual(normalizeEngineering(edited).experience, edited.experience);
});
const [piksy, quietDesktop, sidecar] = defaults.tools;

test("the default tool catalog shows Piksy, Quiet Desktop, and Sidecar with build notes", () => {
  assert.deepEqual(defaults.tools.map(tool => tool.id), ["piksy", "quiet-desktop", "sidecar"]);
  assert.ok(defaults.tools.every(tool => tool.visible && tool.whyBuilt));
  assert.doesNotThrow(() => validateEngineering(defaults));
});

test("legacy CMS content drops JSON Desk, adds missing tools, and keeps existing edits", () => {
  const customPiksy = { ...piksy, summary: "Edited in admin", visible: false, whyBuilt: undefined };
  const customSidecar = { ...sidecar, whyBuilt: "Edited build note" };
  const customTool = { ...piksy, id: "custom-tool", title: "Custom Tool", kind: "link" };
  const retired = { id: "json-desk", title: "JSON Desk" };
  const jsonAlias = { id: "custom-json", title: "JSON", kind: "json-desk" };
  const migrated = normalizeEngineering({ ...defaults, schemaVersion: 3, defaultTheme: "light", tools: [customPiksy, retired, customTool, jsonAlias, customSidecar] });
  assert.deepEqual(migrated.tools.map(tool => tool.id), ["piksy", "custom-tool", "sidecar", "quiet-desktop"]);
  assert.equal(migrated.tools[0].summary, "Edited in admin");
  assert.equal(migrated.tools[0].visible, false);
  assert.equal(migrated.tools[0].whyBuilt, piksy.whyBuilt);
  assert.equal(migrated.tools[2].whyBuilt, "Edited build note");
  assert.equal(migrated.defaultTheme, "dark");
  assert.deepEqual(normalizeEngineering(migrated), migrated);
});

test("newly saved admin choices are not overwritten by the migration", () => {
  const content = normalizeEngineering({ ...defaults, tools: [{ ...quietDesktop, visible: false, whyBuilt: "" }] });
  assert.deepEqual(content.tools, [{ ...quietDesktop, visible: false, whyBuilt: "" }]);
});

test("the Piksy gallery points to two bundled screenshots", () => {
  assert.equal(piksyScreenshots.length, 2);
  for (const shot of piksyScreenshots) assert.ok(existsSync(new URL(`../public${shot.src}`, import.meta.url)), shot.src);
});

test("the existing saved Sidecar tool gets its source link without changing visibility or build notes", () => {
  const blank = { ...sidecar, url: "", actionLabel: "Open Sidecar", visible: false, whyBuilt: "Custom note" };
  const [result] = normalizeEngineering({ ...defaults, schemaVersion: 4, tools: [blank] }).tools;
  assert.deepEqual(result, { ...blank, url: sidecar.url, actionLabel: sidecar.actionLabel });
});

test("the desktop tools use versioned GitHub EXE assets and all screenshot galleries are bundled", () => {
  assert.deepEqual([...desktopDownloads.keys()], ["quiet-desktop", "sidecar"]);
  for (const download of desktopDownloads.values()) {
    const url = new URL(download.url);
    assert.equal(url.origin, "https://github.com");
    assert.match(url.pathname, /\/releases\/download\/v\d+\.\d+\.\d+\/[^/]+\.exe$/);
  }
  for (const gallery of [...desktopToolScreenshots.values(), ...projectScreenshots.values()]) {
    for (const shot of gallery) assert.ok(existsSync(new URL(`../public${shot.src}`, import.meta.url)), shot.src);
  }
});

test("phone previews use bundled portrait captures", () => {
  for (const [key, shot] of phonePreviews) {
    assert.match(key, /^project:/);
    assert.ok(shot.width < shot.height);
    assert.ok(existsSync(new URL(`../public${shot.src}`, import.meta.url)), shot.src);
  }
});
