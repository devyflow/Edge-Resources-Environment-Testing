"use client";

import { useEffect, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";
import s from "./engineering-workspace.module.css";

const dateFormat = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

export function WorkNetworkStatus() {
  const [online, setOnline] = useState<boolean | null>(null);
  useEffect(() => {
    const refresh = () => setOnline(navigator.onLine);
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    return () => { window.removeEventListener("online", refresh); window.removeEventListener("offline", refresh); };
  }, []);

  const label = online === null ? "Network status" : online ? "Browser is online" : "Browser is offline";
  const Icon = online === false ? WifiOff : Wifi;
  return <span className={s.menuNetwork} role="img" aria-label={label} title={label}><Icon size={15} aria-hidden="true" /></span>;
}

export function WorkMenuClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      const next = new Date();
      setNow(next);
      timer = window.setTimeout(refresh, 60_000 - next.getTime() % 60_000);
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearTimeout(timer); document.removeEventListener("visibilitychange", refresh); };
  }, []);

  return <time className={s.menuClock} dateTime={now?.toISOString()} title={now?.toLocaleString()}>
    {now && <><span className={s.menuDate}>{dateFormat.format(now).replace(",", "")}</span>{" "}<span className={s.menuTime}>{timeFormat.format(now)}</span></>}
  </time>;
}
