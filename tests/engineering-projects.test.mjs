import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

const resolveExtensions = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./engineer-preview-data" && context.parentURL?.endsWith("/engineer-project-store.ts")) {
      return nextResolve(specifier + ".ts", context);
    }
    return nextResolve(specifier, context);
  },
});
const { engineeringProjectsRevision, initialEngineerProjects, upgradeEngineerProjects } = await import("../lib/engineer-project-store.ts");
resolveExtensions.deregister();

const defaults = initialEngineerProjects();
const storeIntelligence = defaults.find(project => project.slug === "store-intelligence");

test("GlucoTwin, RaktSetu, and NYC Mobility Atlas lead Selected Work", () => {
  const featured = defaults.filter(project => project.visible && project.selected);
  assert.deepEqual(featured.slice(0, 3).map(project => project.slug), ["glucotwin", "raktsetu", "nyc-mobility-atlas"]);
  assert.equal(storeIntelligence.liveUrl, "https://vercel-demo-virid-delta.vercel.app/");
});

test("older CMS lists receive RaktSetu and the public Store Intelligence demo", () => {
  for (const oldUrl of ["", "https://vercel-demo.vercel.app/"]) {
    const saved = [defaults[0], { ...storeIntelligence, liveUrl: oldUrl, visible: false, summary: "Edited in admin" }];
    const upgraded = upgradeEngineerProjects(saved, 1);
    assert.deepEqual(upgraded.map(project => project.slug), ["glucotwin", "raktsetu", "nyc-mobility-atlas", "store-intelligence"]);
    assert.deepEqual(upgraded[3], { ...saved[1], liveUrl: storeIntelligence.liveUrl });
  }
});

test("the update preserves saved RaktSetu visibility and unrelated demo URLs", () => {
  const saved = [{ ...defaults[1], visible: false }, { ...storeIntelligence, liveUrl: "https://example.com/custom-demo" }];
  assert.deepEqual(upgradeEngineerProjects(saved, 1).filter(project => project.slug !== "nyc-mobility-atlas"), saved);
  assert.deepEqual(upgradeEngineerProjects([storeIntelligence], engineeringProjectsRevision), [storeIntelligence]);
});

test("adding the atlas preserves edited entries and does not restore projects removed in revision 2", () => {
  const atlas = defaults.find(project => project.slug === "nyc-mobility-atlas");
  const existing = [{ ...storeIntelligence, liveUrl: "" }, defaults[0]];
  assert.deepEqual(upgradeEngineerProjects(existing, 2), [...existing, atlas]);
  const editedAtlas = { ...atlas, visible: false, summary: "Editor's notes" };
  assert.deepEqual(upgradeEngineerProjects([...existing, editedAtlas], 2), [...existing, editedAtlas]);
});

test("all six Engineering case studies have eight distinct questions and nonempty answers", () => {
  assert.equal(defaults.length, 6);
  for (const { slug, faq } of defaults) {
    assert.equal(faq.length, 8, slug);
    assert.equal(new Set(faq.map(entry => entry.question.trim().toLowerCase())).size, faq.length, slug);
    assert.ok(faq.every(entry => entry.question.trim().endsWith("?") && entry.answer.trim()), slug);
  }
});

test("saved case studies gain questions without overwriting edits or restoring deleted projects", () => {
  const flagship = defaults[0];
  const editedAnswer = { question: ` ${flagship.faq[0].question.toLowerCase()} `, answer: "Keep my answer" };
  const originalQuestion = { question: "Why did I build this?", answer: "My own notes" };
  const existing = { ...flagship, visible: false, selected: false, faq: [editedAnswer, originalQuestion] };
  const custom = { ...flagship, slug: "custom-project", faq: [originalQuestion] };
  const upgraded = upgradeEngineerProjects([existing, custom], 3);
  assert.deepEqual(upgraded.map(project => project.slug), [flagship.slug, custom.slug]);
  assert.equal(upgraded[0].faq.length, 8);
  assert.deepEqual(upgraded[0].faq.slice(0, 2), existing.faq);
  assert.ok(!upgraded[0].faq.some(entry => entry.question === flagship.faq[0].question));
  assert.equal(upgraded[0].visible, false);
  assert.equal(upgraded[0].selected, false);
  assert.deepEqual(upgraded[1], custom);
  assert.deepEqual(upgradeEngineerProjects(upgraded, 3), upgraded);
  assert.deepEqual(upgradeEngineerProjects([existing], engineeringProjectsRevision), [existing]);
});
