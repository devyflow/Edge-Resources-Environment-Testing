import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";

export type GithubDay = { date: string; level: number; count: number };
export type GithubCalendar = { days: GithubDay[]; total: number };
type Node = DefaultTreeAdapterTypes.Node;

export function parseGithubCalendar(html: string): GithubCalendar | null {
  const cells: { date: string; level: number; id: string }[] = [];
  const counts = new Map<string, number>();
  function read(node: Node) {
    if ("tagName" in node) {
      const attr = (name: string) => node.attrs.find(item => item.name === name)?.value ?? "";
      if (node.tagName === "td" && attr("class").split(/\s+/).includes("ContributionCalendar-day")) {
        const date = attr("data-date"), level = attr("data-level"), id = attr("id");
        if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && /^[0-4]$/.test(level) && id) cells.push({ date, level: Number(level), id });
      } else if (node.tagName === "tool-tip") {
        const text = node.childNodes.flatMap(child => "value" in child ? [child.value] : []).join("").trim();
        const match = /^(No|[\d,]+) contributions?\b/.exec(text);
        if (match) counts.set(attr("for"), match[1] === "No" ? 0 : Number(match[1].replace(/,/g, "")));
      }
    }
    if ("childNodes" in node) node.childNodes.forEach(read);
  }
  read(parseFragment(html));
  if (!cells.length || cells.length > 380 || cells.some(cell => !counts.has(cell.id))) return null;
  const days = cells.map(({ id, date, level }) => ({ date, level, count: counts.get(id)! })).sort((a, b) => a.date.localeCompare(b.date));
  if (new Set(days.map(day => day.date)).size !== days.length) return null;
  return { days, total: days.reduce((total, day) => total + day.count, 0) };
}
