import assert from "node:assert/strict";
import test from "node:test";
import { latestXPostUrls, loadPublicXPost, safeXPostMarkup } from "../lib/x-work-posts.ts";

test("pulls the latest three original public posts for the configured X profile", async () => {
  const requests = [];
  const fetch = async (url, options) => {
    requests.push(url);
    assert.equal(options.headers.Authorization, "Bearer test-token");
    assert.equal(options.redirect, "error");
    return Response.json({ data: requests.length === 1 ? { id: "12345", protected: false }
      : [{ id: "555" }, { id: "555" }, { id: "<invalid>" }, { id: "444" }, { id: "333" }, { id: "222" }] });
  };
  assert.deepEqual(await latestXPostUrls("test-token", "devyflow", fetch), ["555", "444", "333"].map(id => `https://x.com/devyflow/status/${id}`));
  assert.deepEqual(requests, ["https://api.x.com/2/users/by/username/devyflow?user.fields=protected", "https://api.x.com/2/users/12345/tweets?exclude=replies,retweets&max_results=5"]);
});

test("no token, protected profiles and failed X requests never expose posts", async () => {
  let count = 0;
  const request = async () => { count++; return Response.json({ data: { id: "12345", protected: true } }); };
  assert.deepEqual(await latestXPostUrls("", "devyflow", request), []);
  assert.equal(count, 0);
  assert.deepEqual(await latestXPostUrls("test-token", "devyflow", request), []);
  assert.equal(count, 1);
  assert.deepEqual(await latestXPostUrls("test-token", "devyflow", async () => new Response(null, { status: 429 })), []);
});

test("oEmbed markup retains the inline post while dropping unexpected elements and attributes", () => {
  const markup = safeXPostMarkup(`<blockquote class="twitter-tweet" onclick="bad()"><p>Post &amp; text<br><a href="http://t.co/link">shared link</a><a href="javascript:bad()">unsafe link</a></p><img src="bad" onerror="bad()"><script>bad()</script><a href="https://x.com/devyflow/status/123">Dec 5</a></blockquote><script>bad()</script>`, "dark");
  assert.match(markup, /data-theme="dark" data-dnt="true"/);
  assert.match(markup, /Post &amp; text<br>/);
  assert.match(markup, /href="https:\/\/t.co\/link"/);
  assert.match(markup, /href="https:\/\/x.com\/devyflow\/status\/123"/);
  assert.doesNotMatch(markup, /onclick|onerror|<script|javascript:|<img/);
  assert.equal(safeXPostMarkup('<a class="twitter-timeline">No post</a>', "light"), "");
});

test("featured embeds use the public X endpoint without credentials", async () => {
  let calls = 0;
  const request = async (url, options) => {
    calls++;
    const embed = new URL(url);
    assert.equal(embed.origin + embed.pathname, "https://publish.x.com/oembed");
    assert.equal(embed.searchParams.get("url"), "https://x.com/devyflow/status/123");
    assert.equal(embed.searchParams.get("omit_script"), "true");
    assert.equal(options.headers, undefined);
    return Response.json({ html: "test embed" });
  };
  assert.equal(await loadPublicXPost("https://x.com/devyflow/status/123", request), "test embed");
  assert.equal(await loadPublicXPost("https://x.com.evil.example/devyflow/status/123", request), "");
  assert.equal(calls, 1);
  assert.equal(await loadPublicXPost("https://x.com/devyflow/status/123", async () => new Response(null, { status: 404 })), "");
});
