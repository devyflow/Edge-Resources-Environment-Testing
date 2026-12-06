"use client";

import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Activity, ChevronDown, FileCode2, FileText, FileType2, Image, PanelsRightBottom, ScrollText, Wrench, X } from "lucide-react";
import { closeFile, openFile, restoreOpenFiles, workHref, workTabsStorageKey, type WorkFile, type WorkKey } from "@/lib/work-tabs";
import Link from "./work-link";
import s from "./engineering-workspace.module.css";

export function FileIcon({ file }: { file: WorkFile }) {
  const Icon = file.key === "activity" ? Activity : file.key === "resume-pdf" ? FileType2 : file.key === "readme" ? ScrollText : file.key === "tool:piksy" ? Image
    : file.key === "tool:sidecar" ? PanelsRightBottom : file.kind === "tool" ? Wrench
    : file.kind === "project" ? FileCode2 : FileText;
  return <Icon size={15} aria-hidden="true" className={s.fileIcon} data-kind={file.kind} data-file-type={file.key === "resume-pdf" ? "pdf" : undefined} />;
}

export function useWorkTabs(files: WorkFile[], requested: WorkKey | null) {
  const router = useRouter();
  const catalog = useMemo(() => new Map(files.map(file => [file.key, file])), [files]);
  const active = requested && catalog.has(requested) ? requested : null;
  const [open, setOpen] = useState<WorkKey[]>(() => restoreOpenFiles(null, new Set(catalog.keys()), active));
  const [recentlyClosed, setRecentlyClosed] = useState<WorkKey | null>(null);
  const current = useRef(open);
  const restored = useRef(false);
  const intended = useRef(active);
  const closing = useRef(new Set<WorkKey>());
  const write = useCallback((next: WorkKey[]) => {
    const previous = current.current;
    if (next.length === previous.length && next.every((key, index) => key === previous[index])) return;
    current.current = next;
    setOpen(next);
    try { localStorage.setItem(workTabsStorageKey, JSON.stringify(next)); } catch { /* Tabs still work in memory. */ }
  }, []);

  useLayoutEffect(() => {
    // Two quick closes can finish before the first route replacement commits.
    if (active && closing.current.has(active)) return;
    closing.current.clear();
    intended.current = active;
    if (!restored.current) {
      let raw = null;
      try { raw = localStorage.getItem(workTabsStorageKey); } catch {}
      restored.current = true;
      write(restoreOpenFiles(raw, new Set(catalog.keys()), active));
    } else {
      const valid = current.current.filter(key => catalog.has(key));
      write(active ? openFile(valid, active) : valid);
    }
  }, [active, catalog, write]);

  function remember(key: WorkKey) {
    if (!catalog.has(key)) return;
    closing.current.clear();
    intended.current = key;
    write(openFile(current.current, key));
  }
  function close(key: WorkKey) {
    if (current.current.includes(key)) setRecentlyClosed(key);
    const next = closeFile(current.current, key, intended.current);
    write(next.open);
    if (key === intended.current) {
      closing.current.add(key);
      intended.current = next.active;
      router.replace(workHref(next.active), { scroll: false });
    }
    return next.active;
  }
  function closeOthers() {
    const key = intended.current;
    if (!key) return;
    const last = current.current.filter(item => item !== key).at(-1);
    if (last) setRecentlyClosed(last);
    write([key]);
  }
  const closed = recentlyClosed && catalog.has(recentlyClosed) && !open.includes(recentlyClosed) ? recentlyClosed : null;
  return { active, catalog, open, recentlyClosed: closed, remember, close, closeOthers };
}

export default function WorkTabBar({ session }: { session: ReturnType<typeof useWorkTabs> }) {
  const { active, catalog, open, remember, close } = session;
  const router = useRouter();
  const rail = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const focusTab = (key: WorkKey | null) => {
    const anchor = key ? rail.current?.querySelector<HTMLAnchorElement>(`[data-file="${CSS.escape(key)}"]`) : null;
    (anchor ?? document.getElementById("work-navigator-toggle"))?.focus({ preventScroll: true });
  };
  useLayoutEffect(() => {
    const el = rail.current;
    if (!el || !el.parentElement) return;
    const bar = el.parentElement;
    const fit = () => {
      const used = Array.from(el.children).reduce((sum, tab) => sum + tab.getBoundingClientRect().width, 0);
      setOverflow(used > bar.clientWidth + 1);
      const selected = el.querySelector('[data-active="true"]')?.getBoundingClientRect();
      if (!selected) return;
      const bounds = el.getBoundingClientRect();
      if (selected.left < bounds.left) el.scrollLeft += selected.left - bounds.left;
      else if (selected.right > bounds.right) el.scrollLeft += selected.right - bounds.right;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    observer.observe(bar);
    return () => observer.disconnect();
  }, [active, open, overflow]);

  function select(key: WorkKey) {
    remember(key); router.push(workHref(key), { scroll: false }); focusTab(key);
  }
  function discard(key: WorkKey) {
    const next = close(key);
    requestAnimationFrame(() => focusTab(next));
  }
  function keys(event: KeyboardEvent, key: WorkKey) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const i = open.indexOf(key);
    if (event.key === "Delete") { event.preventDefault(); discard(key); return; }
    const dest = { ArrowLeft: (i + open.length - 1) % open.length, ArrowRight: (i + 1) % open.length, Home: 0, End: open.length - 1 }[event.key];
    if (dest !== undefined) { event.preventDefault(); select(open[dest]); }
  }
  return <nav className={s.tabBar} aria-label="Open files">
    <div className={s.tabRail} ref={rail}>{open.map(key => {
      const file = catalog.get(key);
      if (!file) return null;
      return <div className={s.tab} data-active={key === active} key={key}>
        <Link href={workHref(key)} scroll={false} data-file={key} aria-current={key === active ? "page" : undefined} title={file.filename}
          onKeyDown={e => keys(e, key)} onAuxClick={e => { if (e.button === 1) { e.preventDefault(); discard(key); } }}>
          <FileIcon file={file} /><span>{file.filename}</span>
        </Link>
        <button type="button" title={`Close ${file.filename}`} aria-label={`Close ${file.filename}`} onClick={() => discard(key)}><X size={14} /></button>
      </div>;
    })}</div>
    {overflow && <label className={s.tabPicker} title="All open files"><ChevronDown size={16} />
      <select aria-label="Switch open file" value={active ?? ""} onChange={e => select(e.target.value as WorkKey)}>
        {!active && <option value="" disabled>Open files</option>}{open.map(key => <option key={key} value={key}>{catalog.get(key)?.filename}</option>)}
      </select>
    </label>}
  </nav>;
}
