import assert from "node:assert/strict";
import test from "node:test";
import { githubAccountFromProfile, initialEngineeringContent, linkedinActivityUrl, linkedinPostEmbedUrl, normalizeEngineering, socialPostUrl, validateWorkActivity } from "../lib/engineering-content.ts";
import { githubEvents } from "../lib/github-work-events.ts";

test("activity uses the configured account and canonical public social links", () => {
  assert.equal(githubAccountFromProfile("https://github.com/Devyl-byte"), "Devyl-byte");
  assert.equal(githubAccountFromProfile("https://github.com/devyflow/Sidecar"), "");
  assert.equal(linkedinActivityUrl("https://www.linkedin.com/in/devyanshuv-agrawal/"), "https://www.linkedin.com/in/devyanshuv-agrawal/recent-activity/all/");
  assert.equal(socialPostUrl("https://twitter.com/Devyflow/status/123?s=20", "x"), "https://x.com/devyflow/status/123");
  assert.equal(socialPostUrl("https://www.linkedin.com/feed/update/urn:li:activity:456/?tracking=1", "linkedin"), "https://www.linkedin.com/feed/update/urn:li:activity:456/");
  assert.equal(socialPostUrl("https://www.linkedin.com.evil.example/posts/fake", "linkedin"), "");
  assert.equal(socialPostUrl("https://x.com/devyflow", "x"), "");
});

test("admin selections are normalized, duplicates removed, and invalid drafts rejected", () => {
  const activity = { githubAccount: " @devyflow ", xPosts: [{ url: "https://x.com/devyflow/status/123", note: " Update " }, { url: "https://twitter.com/devyflow/status/123", note: "Duplicate" }], linkedinPosts: [] };
  assert.doesNotThrow(() => validateWorkActivity(activity));
  assert.deepEqual(normalizeEngineering({ ...initialEngineeringContent(), activity }).activity, {
    githubAccount: "devyflow", xPosts: [{ url: "https://x.com/devyflow/status/123", note: "Update" }], linkedinPosts: [],
  });
  assert.throws(() => validateWorkActivity({ ...activity, githubAccount: "https://github.com/devyflow" }), /username/);
  assert.throws(() => validateWorkActivity({ ...activity, linkedinPosts: [{ url: "javascript:alert(1)", note: "Invalid" }] }), /LinkedIn post link/);
});

test("the GitHub activity list shows public work only and uses original repo links", () => {
  const event = { id: "7", public: true, created_at: "2026-12-05T10:00:00Z", type: "PullRequestEvent", repo: { name: "devyflow/sidecar" }, payload: { action: "opened", number: 4 } };
  assert.deepEqual(githubEvents([null, { ...event, public: false }, { ...event, type: "WatchEvent" }, { ...event, repo: { name: "example/.." } }, event]), [{
    id: "7", date: event.created_at, repo: "devyflow/sidecar", label: "Opened a pull request", href: "https://github.com/devyflow/sidecar/pull/4",
  }]);
});

test("official LinkedIn embed URLs also save a direct post link", () => {
  const url = "https://www.linkedin.com/feed/update/urn:li:share:456/";
  const embedUrl = "https://www.linkedin.com/embed/feed/update/urn:li:share:456";
  const activity = { githubAccount: "", xPosts: [], linkedinPosts: [{ url: `${embedUrl}?tracking=1`, note: " Update " }] };
  const content = normalizeEngineering({ ...initialEngineeringContent(), activity });
  assert.doesNotThrow(() => validateWorkActivity(activity));
  assert.deepEqual(content.activity.linkedinPosts, [{ url, embedUrl, note: "Update" }]);
  assert.deepEqual(normalizeEngineering(content).activity, content.activity);
  assert.equal(linkedinPostEmbedUrl(url), "");
  assert.equal(linkedinPostEmbedUrl(embedUrl.replace("linkedin.com", "linkedin.com.evil.example")), "");
  assert.equal(linkedinPostEmbedUrl(embedUrl.replace("https:", "http:")), "");
  assert.equal(linkedinPostEmbedUrl(`${embedUrl}/extra`), "");
  assert.equal(linkedinPostEmbedUrl(embedUrl.replace("www.", "user@www.")), "");
});
