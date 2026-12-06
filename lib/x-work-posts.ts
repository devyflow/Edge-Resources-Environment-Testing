import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";

const postId = /^\d{1,19}$/;

export async function latestXPostUrls(token: string, username: string, request: typeof fetch = fetch): Promise<string[]> {
  if (!token || !/^[a-z0-9_]{1,15}$/i.test(username)) return [];
  const get = async (path: string) => {
    const response = await request(`https://api.x.com/2/${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      redirect: "error",
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) return null;
    return response.json();
  };
  try {
    const account = (await get(`users/by/username/${username}?user.fields=protected`))?.data;
    if (typeof account?.id !== "string" || !postId.test(account.id) || account.protected !== false) return [];
    const response = await get(`users/${account.id}/tweets?exclude=replies,retweets&max_results=5`);
    if (!Array.isArray(response?.data)) return [];
    const ids = response.data.flatMap((post: { id?: unknown } | null) =>
      typeof post?.id === "string" && postId.test(post.id) ? [post.id] : []);
    return [...new Set<string>(ids)].slice(0, 3).map(id => `https://x.com/${username}/status/${id}`);
  } catch {
    return [];
  }
}

export async function loadPublicXPost(url: string, request: typeof fetch = fetch): Promise<string> {
  if (!/^https:\/\/x\.com\/[a-z\d_]+\/status\/\d+$/.test(url)) return "";
  try {
    const params = new URLSearchParams({ url, omit_script: "true", dnt: "true", hide_thread: "true" });
    const res = await request(`https://publish.x.com/oembed?${params}`, { next: { revalidate: 900 }, signal: AbortSignal.timeout(4500) });
    const data = res.ok ? await res.json() : null;
    return typeof data?.html === "string" ? data.html : "";
  } catch { return ""; }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export function safeXPostMarkup(html: string, theme: "dark" | "light") {
  if (html.length > 30_000) return "";
  const post = parseFragment(html).childNodes.find(node =>
    "tagName" in node && node.tagName === "blockquote" && node.attrs.some(attr => attr.name === "class" && attr.value === "twitter-tweet"));
  if (!post || !("childNodes" in post)) return "";

  // Keep X's public oEmbed fallback text and links without executing its HTML.
  function render(node: DefaultTreeAdapterTypes.Node): string {
    if ("value" in node) return escapeHtml(node.value);
    if (!("tagName" in node)) return "";
    if (node.tagName === "br") return "<br>";
    if (node.tagName !== "a" && node.tagName !== "p") return "";
    const content = node.childNodes.map(render).join("");
    if (node.tagName === "p") return `<p dir="auto">${content}</p>`;
    try {
      const url = new URL(node.attrs.find(attr => attr.name === "href")?.value ?? "");
      if (url.protocol === "http:" && url.hostname === "t.co") url.protocol = "https:";
      if (url.protocol === "https:" && !url.username && !url.password && !url.port && ["x.com", "twitter.com", "www.x.com", "www.twitter.com", "t.co"].includes(url.hostname)) {
        return `<a href="${escapeHtml(url.href)}" target="_blank" rel="noreferrer">${content}</a>`;
      }
    } catch { /* Display text if the link cannot be used. */ }
    return content;
  }
  const content = post.childNodes.map(render).join("").trim();
  return content ? `<blockquote class="twitter-tweet" data-theme="${theme}" data-dnt="true" data-conversation="none">${content}</blockquote>` : "";
}
