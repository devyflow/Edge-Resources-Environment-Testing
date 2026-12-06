import { unstable_cache } from "next/cache";
import { engineerProfile } from "@/lib/engineer-profile";
import { normalizeEngineering, maxSocialPosts, socialPostUrl } from "@/lib/engineering-content";
import { loadPortfolioDataServer } from "@/lib/portfolio-data-server";
import { latestXPostUrls, loadPublicXPost, safeXPostMarkup } from "@/lib/x-work-posts";

const profile = engineerProfile.x.url;
const loadXPosts = unstable_cache(async () => {
  const token = process.env.X_BEARER_TOKEN?.trim();
  if (!token) return [];
  return latestXPostUrls(token, engineerProfile.x.handle.slice(1));
}, ["devyflow-x-post-urls-v1", profile], { revalidate: 3600 });

const reportTimeline = `const timeline = document.querySelector('#timeline');
let sentHeight = 0;
function report() {
  const height = Math.ceil(timeline.getBoundingClientRect().height);
  if ((!timeline.hasAttribute('data-posts') && height < 80) || height === sentHeight || height < 1) return;
  sentHeight = height;
  window.parent.postMessage({ type: 'devyflow-x-timeline', height: height }, '*');
}
new ResizeObserver(report).observe(timeline);
report();`;

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const dark = params.get("theme") === "dark";
  const theme = dark ? "dark" : "light";
  const localStudio = process.env.NODE_ENV === "development" && (process.env.NEXT_PUBLIC_CONTENT_MODE === "local" || !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const featured = localStudio
    ? params.getAll("post").slice(0, maxSocialPosts).map(url => socialPostUrl(url, "x")).filter(Boolean)
    : normalizeEngineering((await loadPortfolioDataServer()).engineering).activity.xPosts.map(post => post.url);
  const urls = featured.length ? [...new Set(featured)] : process.env.X_BEARER_TOKEN?.trim() ? await loadXPosts() : [];
  const markup = await Promise.all(urls.map(url => loadPublicXPost(url)));
  const posts = markup.map(html => safeXPostMarkup(html, theme)).join("");
  const content = posts || `<a class="twitter-timeline" data-theme="${theme}" data-height="480" data-dnt="true" data-chrome="nofooter" href="${profile}" target="_blank" rel="noreferrer">View posts on X</a>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Latest X posts</title>
  <style>html{color-scheme:${theme}}body{margin:0;font:14px/1.55 system-ui;background:${dark ? "#2c2b34" : "#ffffff"};color:${dark ? "#f5f1f9" : "#272633"}}a{color:inherit}iframe{max-width:100%}#timeline{display:flow-root}#timeline>a{display:inline-block;padding:12px}blockquote{margin:0;padding:14px 16px;border-bottom:1px solid ${dark ? "#514f5a" : "#dedde3"};overflow-wrap:anywhere}blockquote:last-child{border-bottom:0}blockquote p{margin:0 0 8px}</style></head>
  <body><div id="timeline"${posts ? " data-posts" : ""}>${content}</div>
  <script>${reportTimeline}</script><script async src="https://platform.x.com/widgets.js"></script></body></html>`;
  return new Response(html, { headers: {
    "Content-Type": "text/html; charset=utf-8",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
    "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline' https://platform.x.com https://platform.twitter.com https://cdn.syndication.twimg.com https://syndication.twitter.com https://syndication.x.com; style-src 'unsafe-inline'; img-src https://*.twimg.com data:; connect-src https://syndication.x.com https://syndication.twitter.com https://platform.x.com https://platform.twitter.com; frame-src https://platform.x.com https://platform.twitter.com https://syndication.x.com https://syndication.twitter.com; base-uri 'none'; form-action 'none'; frame-ancestors 'self'; sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox",
  } });
}
