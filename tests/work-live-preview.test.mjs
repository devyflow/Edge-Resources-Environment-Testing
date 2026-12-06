import assert from "node:assert/strict";
import test from "node:test";
import { desktopPreviewScale, workDemoLinks, workDemoOrigins } from "../lib/work-live-preview.ts";

test("only verified HTTPS project origins can be framed, with separate links for others", () => {
  for (const origin of workDemoOrigins) assert.equal(workDemoLinks(origin).frame, `${origin}/`);
  assert.equal(workDemoLinks("https://piksy.xyz").frame, "https://www.piksy.xyz/");
  assert.equal(workDemoLinks("https://vercel-demo-virid-delta.vercel.app").frame, null);
  assert.equal(workDemoLinks("https://raktsetup.vercel.app.evil.example/").frame, null);
  assert.equal(workDemoLinks("http://raktsetup.vercel.app"), null);
  assert.equal(workDemoLinks("https://user@raktsetup.vercel.app"), null);
});

test("desktop layout fits the smaller axis without resizing its viewport", () => {
  assert.equal(desktopPreviewScale(0, 0), 0);
  assert.equal(desktopPreviewScale(300, 500), .25);
  assert.equal(desktopPreviewScale(700, 375), .5);
  assert.equal(desktopPreviewScale(1400, 900), 1);
});
