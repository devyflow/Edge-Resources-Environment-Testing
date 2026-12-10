"use client";

import { UsersRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isVisitorCount, ordinalSuffix, visitorId, visitorKey } from "@/lib/visitor-counter";
import s from "./visitor-count.module.css";

function browserId() {
  try {
    const saved = localStorage.getItem(visitorKey);
    if (visitorId(saved)) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem(visitorKey, id);
    return id;
  } catch { return null; }
}

type Reading = { total: number | null; visitorNumber: number | null };

async function fetchValue(field: "total" | "visitorNumber", id?: string) {
  try {
    const response = await fetch("/api/visitors", id
      ? { method: "POST", headers: { "x-portfolio-visitor": id }, cache: "no-store" }
      : { cache: "no-store" });
    if (!response.ok) return null;
    const value: unknown = (await response.json())?.[field];
    return isVisitorCount(value) ? value : null;
  } catch { return null; }
}

let totalRequest: Promise<number | null> | undefined;
function fetchTotal() {
  totalRequest ??= fetchValue("total").finally(() => { totalRequest = undefined; });
  return totalRequest;
}

let pending: Promise<Reading> | undefined;
function fetchCount() {
  pending ??= (async () => {
    let id: string | null = null;
    try { id = navigator.locks ? await navigator.locks.request(visitorKey, browserId) : browserId(); } catch {}
    const visitorNumber = id ? await fetchValue("visitorNumber", id) : null;
    // Read after registration so the shared total includes this browser.
    return { visitorNumber, total: await fetchTotal() };
  })().finally(() => { pending = undefined; });
  return pending;
}

export default function VisitorCount({ className }: { className?: string }) {
  const path = usePathname();
  const publicPage = path === "/" || /^\/(engineering|photography)(\/|$)/.test(path);
  const [reading, setReading] = useState<Reading | null>(null);
  useEffect(() => {
    if (!publicPage) return;
    let active = true;
    void fetchCount().then(value => { if (active) setReading(value); });
    function onVisible() {
      if (document.visibilityState !== "visible") return;
      void fetchTotal().then(total => {
        if (active && total !== null) setReading(current => ({
          visitorNumber: current?.visitorNumber ?? null,
          total: Math.max(total, current?.total ?? total),
        }));
      });
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [publicPage]);
  if (!publicPage || !reading || (reading.total === null && reading.visitorNumber === null)) return null;
  return <span className={className ? `${s.counter} ${className}` : s.counter} title="One visit per browser while its site data is retained. The public total starts at 3,333.">
    {reading.total !== null && <span className={s.total}><UsersRound size={14} aria-hidden="true" /><span>Total visitors: <strong>{reading.total.toLocaleString("en-US")}</strong></span></span>}
    {reading.visitorNumber !== null && <span className={s.personal} data-separated={reading.total !== null || undefined}>You are the {reading.visitorNumber.toLocaleString("en-US")}<sup>{ordinalSuffix(reading.visitorNumber)}</sup> visitor</span>}
  </span>;
}
