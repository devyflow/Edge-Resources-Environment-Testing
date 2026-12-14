import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

const resolveExtensions = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./engineer-preview-data" && context.parentURL?.endsWith("/engineer-project-store.ts")) {
      return nextResolve(specifier + ".ts", context);
    }
    if (specifier === "./work-live-preview" && context.parentURL?.endsWith("/engineer-preview-data.ts")) {
      return nextResolve(specifier + ".ts", context);
    }
    return nextResolve(specifier, context);
  },
});
const { engineeringProjectsRevision, initialEngineerProjects, upgradeEngineerProjects } = await import("../lib/engineer-project-store.ts");
resolveExtensions.deregister();

const defaults = initialEngineerProjects();
const glucotwin = defaults.find(project => project.slug === "glucotwin");
const raktsetu = defaults.find(project => project.slug === "raktsetu");
const storeIntelligence = defaults.find(project => project.slug === "store-intelligence");
const paridhi = defaults.find(project => project.slug === "paridhi");
const cognipath = defaults.find(project => project.slug === "cognipath");

test("Selected Work follows the requested case study order and leaves Piksy under Tools", () => {
  const featured = defaults.filter(project => project.visible && project.selected);
  assert.deepEqual(featured.map(project => project.slug), [
    "paridhi", "chit-chat-with-food", "raktsetu", "glucotwin", "store-intelligence", "cognipath", "nyc-mobility-atlas",
  ]);
  assert.equal(defaults.at(-1).slug, "piksy");
  assert.equal(storeIntelligence.liveUrl, "https://vercel-demo-virid-delta.vercel.app/");
});

test("older CMS lists receive RaktSetu and the public Store Intelligence demo", () => {
  for (const oldUrl of ["", "https://vercel-demo.vercel.app/"]) {
    const saved = [glucotwin, { ...storeIntelligence, liveUrl: oldUrl, visible: false, summary: "Edited in admin" }];
    const upgraded = upgradeEngineerProjects(saved, 1);
    assert.deepEqual(upgraded.map(project => project.slug), ["paridhi", "raktsetu", "glucotwin", "store-intelligence", "cognipath", "nyc-mobility-atlas"]);
    assert.deepEqual(upgraded.find(project => project.slug === "store-intelligence"), { ...saved[1], liveUrl: storeIntelligence.liveUrl });
  }
});

test("the update preserves saved RaktSetu visibility and unrelated demo URLs", () => {
  const saved = [{ ...raktsetu, visible: false }, { ...storeIntelligence, liveUrl: "https://example.com/custom-demo" }];
  assert.deepEqual(upgradeEngineerProjects(saved, 1).filter(project => !["nyc-mobility-atlas", "paridhi", "cognipath"].includes(project.slug)), saved);
  assert.deepEqual(upgradeEngineerProjects([storeIntelligence], engineeringProjectsRevision), [storeIntelligence]);
});

test("adding the atlas preserves edited entries and does not restore projects removed in revision 2", () => {
  const atlas = defaults.find(project => project.slug === "nyc-mobility-atlas");
  const existing = [{ ...storeIntelligence, liveUrl: "" }, glucotwin];
  assert.deepEqual(upgradeEngineerProjects(existing, 2), [paridhi, glucotwin, existing[0], cognipath, atlas]);
  const editedAtlas = { ...atlas, visible: false, summary: "Editor's notes" };
  assert.deepEqual(upgradeEngineerProjects([...existing, editedAtlas], 2), [paridhi, glucotwin, existing[0], cognipath, editedAtlas]);
});

test("the Paridhi upgrade preserves project customization and does not restore a later deletion", () => {
  const customStore = { ...storeIntelligence, summary: "Edited in admin", faq: [] };
  const atlas = defaults.find(project => project.slug === "nyc-mobility-atlas");
  const saved = [customStore, atlas];
  const upgraded = upgradeEngineerProjects(saved, 4);
  assert.deepEqual(upgraded, [paridhi, customStore, cognipath, atlas]);
  assert.deepEqual(upgradeEngineerProjects(upgraded, 4), upgraded);
  const editedParidhi = { ...paridhi, visible: false, selected: false, faq: [] };
  assert.deepEqual(upgradeEngineerProjects([editedParidhi, ...saved], 4), [editedParidhi, customStore, cognipath, atlas]);
  assert.deepEqual(upgradeEngineerProjects(saved, engineeringProjectsRevision), saved);
});

test("the CogniPath upgrade adds the case study once without overwriting edits", () => {
  const piksy = defaults.find(project => project.slug === "piksy");
  assert.equal(cognipath.visible && cognipath.selected, true);
  assert.equal(cognipath.liveUrl, "https://cognipath-ruby.vercel.app/");
  assert.equal(cognipath.sourceUrl, "");
  const saved = [{ ...storeIntelligence, visible: false, summary: "Edited in admin" }, glucotwin, piksy];
  const upgraded = upgradeEngineerProjects(saved, 5);
  assert.deepEqual(upgraded, [glucotwin, saved[0], cognipath, piksy]);
  assert.deepEqual(upgradeEngineerProjects(upgradeEngineerProjects(saved, 5), 5), upgraded);
  const hiddenCogniPath = { ...cognipath, selected: false, visible: false };
  assert.deepEqual(upgradeEngineerProjects([hiddenCogniPath, ...saved], 5), [glucotwin, saved[0], hiddenCogniPath, piksy]);
  assert.deepEqual(upgradeEngineerProjects(saved, engineeringProjectsRevision), saved);
});

test("the order upgrade preserves custom project positions, edited fields, and deletions", () => {
  const hiddenParidhi = { ...paridhi, visible: false, summary: "Keep my notes" };
  const custom = { ...glucotwin, slug: "custom-project" };
  const piksy = defaults.find(project => project.slug === "piksy");
  const saved = [cognipath, custom, glucotwin, piksy, hiddenParidhi, raktsetu];
  const reordered = [hiddenParidhi, custom, raktsetu, piksy, glucotwin, cognipath];
  assert.deepEqual(upgradeEngineerProjects(saved, 6), reordered);
  assert.deepEqual(upgradeEngineerProjects(reordered, 6), reordered);
  assert.deepEqual(upgradeEngineerProjects(saved, engineeringProjectsRevision), saved);
});

test("GlucoTwin opens DEMO-001 by default without replacing custom project links", () => {
  const dashboard = "https://glucotwin-devyl.vercel.app/?patient=DEMO-001#overview";
  assert.equal(glucotwin.liveUrl, dashboard);
  for (const [revision, liveUrl] of [[7, "https://glucotwin.vercel.app/"], [8, "https://glucotwin-devyl.vercel.app"]]) {
    const old = { ...glucotwin, liveUrl, summary: "Edited in admin" };
    assert.deepEqual(upgradeEngineerProjects([old], revision), [{ ...old, liveUrl: dashboard }]);
  }
  const custom = { ...glucotwin, liveUrl: "https://example.com/custom-demo" };
  assert.deepEqual(upgradeEngineerProjects([custom], 8), [custom]);
});

test("the oldest catalogs restore GlucoTwin by slug rather than by its current rank", () => {
  assert.deepEqual(upgradeEngineerProjects([], 0).map(project => project.slug),
    ["paridhi", "raktsetu", "glucotwin", "cognipath", "nyc-mobility-atlas"]);
});

test("all eight Engineering project pages have eight distinct questions and nonempty answers", () => {
  assert.equal(defaults.length, 8);
  for (const { slug, faq } of defaults) {
    assert.equal(faq.length, 8, slug);
    assert.equal(new Set(faq.map(entry => entry.question.trim().toLowerCase())).size, faq.length, slug);
    assert.ok(faq.every(entry => entry.question.trim().endsWith("?") && entry.answer.trim()), slug);
  }
});

test("saved case studies gain questions without overwriting edits or restoring deleted projects", () => {
  const flagship = glucotwin;
  const editedAnswer = { question: ` ${flagship.faq[0].question.toLowerCase()} `, answer: "Keep my answer" };
  const originalQuestion = { question: "Why did I build this?", answer: "My own notes" };
  const existing = { ...flagship, visible: false, selected: false, faq: [editedAnswer, originalQuestion] };
  const custom = { ...flagship, slug: "custom-project", faq: [originalQuestion] };
  const upgraded = upgradeEngineerProjects([existing, custom], 3);
  assert.deepEqual(upgraded.map(project => project.slug), ["paridhi", flagship.slug, custom.slug, "cognipath"]);
  const updated = upgraded.find(project => project.slug === flagship.slug);
  assert.equal(updated.faq.length, 8);
  assert.deepEqual(updated.faq.slice(0, 2), existing.faq);
  assert.ok(!updated.faq.some(entry => entry.question === flagship.faq[0].question));
  assert.equal(updated.visible, false);
  assert.equal(updated.selected, false);
  assert.deepEqual(upgraded.at(-2), custom);
  assert.deepEqual(upgradeEngineerProjects(upgraded, 3), upgraded);
  assert.deepEqual(upgradeEngineerProjects([existing], engineeringProjectsRevision), [existing]);
});
