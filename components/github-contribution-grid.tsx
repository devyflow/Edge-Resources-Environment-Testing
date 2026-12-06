import { useLayoutEffect, useRef } from "react";
import type { GithubCalendar } from "@/lib/github-calendar";
import s from "./engineering-workspace.module.css";

const month = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
const dayLabel = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
const dayMs = 86_400_000;

export default function GithubContributionGrid({ calendar, account }: { calendar: GithubCalendar; account: string }) {
  const scroll = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (scroll.current) scroll.current.scrollLeft = scroll.current.scrollWidth;
  }, []);
  const first = new Date(calendar.days[0].date);
  const start = first.getTime() - first.getUTCDay() * dayMs;
  const cells = calendar.days.map(day => {
    const date = new Date(day.date);
    return { ...day, column: Math.floor((date.getTime() - start) / (dayMs * 7)) + 1, row: date.getUTCDay() + 2, month: month.format(date), label: dayLabel.format(date) };
  });
  const weeks = cells.at(-1)!.column;
  const monthStarts = cells.filter((day, index) => index > 0 && day.month !== cells[index - 1].month && day.column <= weeks - 2);
  const months = !monthStarts.length || monthStarts[0].column >= 4 ? [cells[0], ...monthStarts] : monthStarts;
  return <figure className={s.contributionFigure}>
    <figcaption><strong>{calendar.total.toLocaleString("en")} {calendar.total === 1 ? "contribution" : "contributions"}</strong><span>Past year</span></figcaption>
    <div ref={scroll} className={s.contributionScroll} role="region" aria-label="GitHub contribution calendar" tabIndex={0}>
      <div className={s.contributionDays} style={{ gridTemplateColumns: `repeat(${weeks}, minmax(10px, 1fr))` }} role="group" aria-label="Daily contribution counts">
        {months.map(day => <span className={s.contributionMonth} key={day.date} style={{ gridColumn: day.column, gridRow: 1 }} aria-hidden="true">{day.month}</span>)}
        {cells.map(day => {
          const label = `${day.count} ${day.count === 1 ? "contribution" : "contributions"} on ${day.label}`;
          return <span key={day.date} className={s.contributionCell} data-level={day.level} style={{ gridColumn: day.column, gridRow: day.row }} role="img" aria-label={label} title={label} />;
        })}
      </div>
    </div>
    <div className={s.contributionFooter}><a href={`https://github.com/${account}#yearly-contributions`} target="_blank" rel="noreferrer">View on GitHub</a>
      <span className={s.contributionLegend}>Less {[0, 1, 2, 3, 4].map(level => <i key={level} className={s.contributionCell} data-level={level} aria-hidden="true" />)} More</span>
    </div>
  </figure>;
}
