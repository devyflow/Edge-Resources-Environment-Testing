"use client";

import { UsersRound } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ordinalSuffix, visitorId, visitorKey } from "@/lib/visitor-counter";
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

type Reading = { number: number; personal: boolean };
let pending: Promise<Reading | null> | undefined;
function fetchCount() {
  pending ??= (async () => {
    const id = navigator.locks ? await navigator.locks.request(visitorKey, browserId) : browserId();
    const response = await fetch("/api/visitors", id
      ? { method: "POST", headers: { "x-portfolio-visitor": id }, cache: "no-store" } : { cache: "no-store" });
    if (!response.ok) return null;
    const { total, visitorNumber } = await response.json();
    const number = id ? visitorNumber : total;
    return Number.isSafeInteger(number) ? { number, personal: Boolean(id) } : null;
  })().catch(() => null).finally(() => { pending = undefined; });
  return pending;
}

export default function VisitorCount() {
  const path = usePathname();
  const publicPage = path === "/" || /^\/(engineering|photography)(\/|$)/.test(path);
  const [reading, setReading] = useState<Reading | null>(null);
  useEffect(() => {
    if (!publicPage) return;
    let active = true;
    void fetchCount().then(value => { if (active) setReading(value); });
    return () => { active = false; };
  }, [publicPage]);
  if (!publicPage || !reading) return null;
  const number = reading.number.toLocaleString("en-US");
  return <span className={s.counter} title="Starts at 3,333. Counts each browser once while its site data is retained.">
    <UsersRound size={14} aria-hidden="true"/><span>{reading.personal
      ? <>You are the {number}<sup>{ordinalSuffix(reading.number)}</sup> visitor</>
      : <>{number} visitors</>}</span>
  </span>;
}
