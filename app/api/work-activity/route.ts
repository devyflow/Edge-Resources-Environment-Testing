import { githubAccount, githubAccountFromProfile } from "@/lib/engineering-content";
import { githubEvents } from "@/lib/github-work-events";
import { parseGithubCalendar } from "@/lib/github-calendar";
import { loadPortfolioDataServer } from "@/lib/portfolio-data-server";
import { selectWorkContent } from "@/lib/work-content";

export async function GET(request: Request) {
  const previewAccount = process.env.NODE_ENV === "development" && githubAccount(new URL(request.url).searchParams.get("previewAccount"));
  let account = previewAccount || "";
  if (!account) {
    const { activity, profile } = selectWorkContent(await loadPortfolioDataServer());
    account = activity.githubAccount || githubAccountFromProfile(profile.github);
  }
  if (!account) return Response.json({ events: [], calendar: null });
  const name = encodeURIComponent(account);
  const [events, calendar] = await Promise.all([
    fetch(`https://api.github.com/users/${name}/events/public?per_page=30`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(8000),
      headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2026-03-10" },
    }).then(async res => {
      const data: unknown = res.ok ? await res.json() : null;
      return Array.isArray(data) ? githubEvents(data) : null;
    }).catch(() => null),
    fetch(`https://github.com/users/${name}/contributions`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
      headers: { Accept: "text/html", "Accept-Language": "en" },
    }).then(async res => res.ok ? parseGithubCalendar(await res.text()) : null).catch(() => null),
  ]);
  return Response.json({ events, calendar });
}
