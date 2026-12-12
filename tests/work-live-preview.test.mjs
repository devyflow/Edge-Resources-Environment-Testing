import assert from "node:assert/strict";
import test from "node:test";
import { desktopPreview, phonePreview, previewScale, workDemoLinks, workDemoOrigins } from "../lib/work-live-preview.ts";

test("only verified HTTPS project origins can be framed, with separate links for others", () => {
  for (const origin of workDemoOrigins) assert.equal(workDemoLinks(origin).frame, `${origin}/`);
  assert.equal(workDemoLinks("https://piksy.xyz").frame, "https://www.piksy.xyz/");
  assert.equal(workDemoLinks("https://paridhi-devyflow.vercel.app/#overview").frame, "https://paridhi-devyflow.vercel.app/#overview");
  const glucotwin = workDemoLinks("https://glucotwin-devyl.vercel.app");
  assert.deepEqual(glucotwin, { external: "https://glucotwin-devyl.vercel.app/", frame: "https://glucotwin.vercel.app/" });
  assert.ok(!workDemoOrigins.includes("https://glucotwin-devyl.vercel.app"));
  assert.equal(workDemoLinks("https://vercel-demo-virid-delta.vercel.app").frame, null);
  assert.deepEqual(workDemoLinks("https://cognipath-ruby.vercel.app/"), { external: "https://cognipath-ruby.vercel.app/", frame: null });
  assert.equal(workDemoLinks("https://raktsetup.vercel.app.evil.example/").frame, null);
  assert.equal(workDemoLinks("https://glucotwin-devyl.vercel.app.evil.example/").frame, null);
  assert.equal(workDemoLinks("http://raktsetup.vercel.app"), null);
  assert.equal(workDemoLinks("https://user@raktsetup.vercel.app"), null);
});

test("desktop layout fits the smaller axis without resizing its viewport", () => {
  assert.equal(previewScale(0, 0, desktopPreview), 0);
  assert.equal(previewScale(300, 500, desktopPreview), .25);
  assert.equal(previewScale(700, 375, desktopPreview), .5);
  assert.equal(previewScale(1400, 900, desktopPreview), 1);
});

test("phone canvas stays portrait inside short, narrow, and expanded IDE panels", () => {
  assert.equal(previewScale(465, 517, phonePreview), 517 / 844);
  assert.equal(previewScale(195, 600, phonePreview), .5);
  assert.equal(previewScale(1200, 900, phonePreview), 1);
});
