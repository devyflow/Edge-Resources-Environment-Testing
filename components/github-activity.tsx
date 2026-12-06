"use client";

import { ArrowUpRight, GitCommitHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import type { GithubCalendar } from "@/lib/github-calendar";
import type { GithubEvent } from "@/lib/github-work-events";
import GithubContributionGrid from "./github-contribution-grid";
import s from "./engineering-workspace.module.css";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
type Activity = { events: GithubEvent[] | null; calendar: GithubCalendar | null };

export default function GithubActivity({ account }: { account: string }) {
  const [result, setResult] = useState<Activity | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]);
    const query = process.env.NODE_ENV === "development" ? `?previewAccount=${encodeURIComponent(account)}` : "";
    void fetch(`/api/work-activity${query}`, { signal }).then(async res => {
      if (!res.ok) throw new Error("GitHub activity unavailable");
      const data: Activity = await res.json();
      if (!controller.signal.aborted) setResult(data);
    }).catch(() => { if (!controller.signal.aborted) setResult({ events: null, calendar: null }); });
    return () => controller.abort();
  }, [account]);
  if (result === null) return <p className={s.activityEmpty} role="status">Loading public GitHub activity&hellip;</p>;
  const { events, calendar } = result;
  if (!calendar && !events) return <p className={s.activityEmpty}>GitHub activity is temporarily unavailable.</p>;
  return <>
    {calendar?.days.length ? <GithubContributionGrid calendar={calendar} account={account} /> : <p className={s.activityEmpty}>Contribution calendar unavailable. <a className={s.textLink} href={`https://github.com/${account}#yearly-contributions`} target="_blank" rel="noreferrer">View on GitHub</a></p>}
    {events?.length ? <ul className={s.activityRows} aria-label="Recent public GitHub contributions">
    {events.map(event => <li key={event.id}><a href={event.href} target="_blank" rel="noreferrer">
      <GitCommitHorizontal size={17} aria-hidden="true" />
      <span><strong>{event.label}</strong><small>{event.repo}</small></span>
      <time dateTime={event.date}>{dateFormat.format(new Date(event.date))}</time><ArrowUpRight size={14} aria-hidden="true" />
    </a></li>)}
    </ul> : <p className={s.activityEmpty}>{events ? "No recent public coding activity." : "Recent events are temporarily unavailable."}</p>}
  </>;
}
