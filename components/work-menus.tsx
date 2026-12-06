"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, Ellipsis, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import s from "./engineering-workspace.module.css";

export type WorkMenuItem = {
  label: string; icon: LucideIcon; select: () => void; checked?: boolean; disabled?: boolean; divider?: boolean; shortcut?: string;
};
type WorkMenu = { label: string; items: WorkMenuItem[] };

export default function WorkMenus({ menus, compact }: { menus: WorkMenu[]; compact?: WorkMenu[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const options = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const focusItem = useRef<"first" | "last" | null>(null);

  function rows(label: string) {
    return Array.from(document.getElementById(`work-menu-${label}`)?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
  }

  useLayoutEffect(() => {
    if (!active || !focusItem.current) return;
    rows(active).at(focusItem.current === "first" ? 0 : -1)?.focus();
    focusItem.current = null;
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const dismiss = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setActive(null); };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [active]);

  useEffect(() => {
    if (!optionsOpen) return;
    const phone = matchMedia("(max-width: 820px)");
    const closeOnWide = () => { if (!phone.matches) options.current?.close(); };
    phone.addEventListener("change", closeOnWide);
    return () => phone.removeEventListener("change", closeOnWide);
  }, [optionsOpen]);

  function renderItem({ label, icon: Icon, select, checked, disabled, divider, shortcut }: WorkMenuItem, onSelect: () => void) {
    return <button type="button" key={label} aria-pressed={checked} disabled={disabled} data-divider={divider || undefined}
      onClick={() => { onSelect(); select(); }}>
      <Icon size={16} aria-hidden="true" /><span>{label}</span>
      {checked && <Check className={s.menuCheck} size={15} aria-hidden="true" />}
      {shortcut && <kbd className={s.menuShortcut} aria-hidden="true">{shortcut}</kbd>}
    </button>;
  }

  return <div className={s.menus} ref={root} role="group" aria-label="IDE menus"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setActive(null); }}
    onKeyDown={event => {
      if (!active) return;
      if (event.key === "Escape") {
        event.preventDefault(); setActive(null); opener.current?.focus();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        const triggers = Array.from(root.current?.querySelectorAll<HTMLButtonElement>(`button.${s.menuTrigger}`) ?? []);
        const current = menus.findIndex(menu => menu.label === active);
        if (current < 0 || !triggers.length) return;
        event.preventDefault();
        const next = (current + (event.key === "ArrowRight" ? 1 : -1) + triggers.length) % triggers.length;
        opener.current = triggers[next];
        setActive(menus[next].label);
        opener.current?.focus();
      } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
        const items = rows(active);
        if (!items.length) return;
        event.preventDefault();
        const current = items.findIndex(row => row === event.target);
        const offset = event.key === "ArrowDown" ? 1 : -1;
        const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1
          : current < 0 ? offset > 0 ? 0 : items.length - 1 : (current + offset + items.length) % items.length;
        items[next]?.focus();
      }
    }}>
    {compact && <button type="button" className={s.compactMenuTrigger} aria-label="Work options" title="Work options"
      aria-haspopup="dialog" aria-expanded={optionsOpen} onClick={() => {
        options.current?.showModal(); setOptionsOpen(true);
      }}><Ellipsis size={22} aria-hidden="true" /></button>}
    {compact && <dialog ref={options} className={s.compactMenu} aria-label="Work options" onClose={() => setOptionsOpen(false)}
      onClick={event => { if (event.target === event.currentTarget) options.current?.close(); }}>
      {optionsOpen && <div>
        <header><strong>Work options</strong><form method="dialog"><button type="submit" className={s.icon} aria-label="Close work options" autoFocus><X size={19} aria-hidden="true" /></button></form></header>
        <div className={s.compactMenuBody}>
          {compact.map(({ label, items }, index) => <details key={label} open={index === 0}>
            <summary>{label}</summary>
            {items.map(item => renderItem(item, () => options.current?.close()))}
          </details>)}
        </div>
      </div>}
    </dialog>}
    {menus.map(({ label, items }) => <div key={label} className={s.menuRoot}>
      <button type="button" className={s.menuTrigger} aria-expanded={active === label} aria-controls={`work-menu-${label}`}
        onClick={event => { opener.current = event.currentTarget; setActive(active === label ? null : label); }}
        onKeyDown={event => {
          if (active === label || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
          event.preventDefault(); event.stopPropagation();
          opener.current = event.currentTarget;
          focusItem.current = event.key === "ArrowDown" ? "first" : "last";
          setActive(label);
        }}>{label}</button>
      <div id={`work-menu-${label}`} className={s.menuPanel} role="group" aria-label={`${label} commands`} hidden={active !== label}>
        {items.map(item => renderItem(item, () => { setActive(null); opener.current?.focus(); }))}
      </div>
    </div>)}
  </div>;
}
