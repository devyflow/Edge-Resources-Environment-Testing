export type GithubEvent = { id: string; date: string; repo: string; label: string; href: string };

const eventLabels: Readonly<Record<string, string>> = {
  PushEvent: "Pushed code", PullRequestEvent: "Updated a pull request", IssuesEvent: "Updated an issue", ReleaseEvent: "Published a release", CreateEvent: "Created a repository or ref",
};

export function githubEvents(data: unknown): GithubEvent[] {
  if (!Array.isArray(data)) return [];
  return data.flatMap((event): GithubEvent[] => {
    const { id, created_at: date, type, repo, payload } = event ?? {};
    if (event?.public !== true || typeof type !== "string" || !Object.hasOwn(eventLabels, type) || typeof id !== "string" ||
      typeof date !== "string" || !Number.isFinite(Date.parse(date)) || typeof repo?.name !== "string" || !/^[\w-]+\/[\w.-]+$/.test(repo.name) || /^[.]+$/.test(repo.name.split("/")[1])) return [];
    const base = `https://github.com/${repo.name}`;
    const action = payload?.action;
    const number = type === "PullRequestEvent" ? payload?.number : payload?.issue?.number;
    const resource = type === "PullRequestEvent" ? "pull" : type === "IssuesEvent" ? "issues" : "";
    const href = resource && Number.isSafeInteger(number) && number > 0 ? `${base}/${resource}/${number}` : base;
    const label = type === "PullRequestEvent" && action === "opened" ? "Opened a pull request"
      : type === "PullRequestEvent" && payload?.pull_request?.merged === true ? "Merged a pull request"
      : type === "IssuesEvent" && action === "opened" ? "Opened an issue" : eventLabels[type];
    const commit = type === "PushEvent" && typeof payload?.head === "string" && /^[a-f\d]{40}$/i.test(payload.head) ? payload.head : "";
    return [{ id, date, repo: repo.name, label, href: commit ? `${base}/commit/${commit}` : href }];
  }).sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 6);
}
