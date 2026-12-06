"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { CornerDownLeft, Search, UserRound, X } from "lucide-react";
import { searchWorkCommands, workCommands, type WorkCommand } from "@/lib/work-commands";
import type { WorkFile } from "@/lib/work-tabs";
import { FileIcon } from "./work-tab-bar";
import s from "./engineering-workspace.module.css";

export default function WorkCommandPalette({ files, onSelect, triggerRef }: {
  files: WorkFile[];
  onSelect: (command: WorkCommand) => void;
  triggerRef?: Ref<HTMLButtonElement>;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const choices = useRef<HTMLDivElement>(null);
  const commands = useMemo(() => workCommands(files), [files]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = searchWorkCommands(commands, query);
  const selected = Math.min(active, results.length - 1);

  function toggle() {
    const box = dialog.current;
    if (!box) return;
    if (box.open) {
      box.close();
      return;
    }
    if (document.querySelector("dialog[open]")) return;
    setQuery("");
    setActive(0);
    box.showModal();
    setOpen(true);
    input.current?.focus();
  }

  useEffect(() => {
    function shortcut(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing || !(event.metaKey || event.ctrlKey)
        || event.altKey || event.shiftKey || event.key.toLowerCase() !== "k") return;
      if (document.querySelector("dialog[open]") && !dialog.current?.open) return;
      event.preventDefault();
      toggle();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  useLayoutEffect(() => {
    if (open && selected >= 0) choices.current?.children[selected]?.scrollIntoView({ block: "nearest" });
  }, [open, selected, query]);

  function select(command: WorkCommand) {
    dialog.current?.close();
    onSelect(command);
  }

  function onSearchKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || results.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const offset = event.key === "ArrowDown" ? 1 : -1;
      setActive((selected + offset + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      select(results[selected]);
    }
  }

  const listId = `${id}-results`;
  return <>
    <button type="button" ref={triggerRef} className={`${s.icon} ${s.commandTrigger}`} title="Quick Open (Ctrl/Cmd+K)"
      aria-label="Open command palette" aria-keyshortcuts="Control+K Meta+K" aria-haspopup="dialog"
      aria-expanded={open} aria-controls={id} onClick={toggle}>
      <Search size={16} aria-hidden="true" /><span>Quick Open</span>
    </button>
    <dialog ref={dialog} id={id} className={s.commandPalette} aria-label="Work commands"
      onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className={s.commandBar}>
        <Search size={19} aria-hidden="true" />
        <input ref={input} type="text" aria-label="Search Work commands" role="combobox" aria-autocomplete="list"
          aria-controls={listId} aria-expanded={open && results.length > 0}
          aria-activedescendant={open && selected >= 0 ? `${id}-option-${selected}` : undefined}
          placeholder="Search commands" autoComplete="off" autoCapitalize="off" spellCheck={false} value={query}
          onChange={event => { setQuery(event.target.value); setActive(0); }} onKeyDown={onSearchKey} />
        <button type="button" className={s.icon} title="Close command palette" aria-label="Close command palette"
          onClick={() => dialog.current?.close()}><X size={16} aria-hidden="true" /></button>
      </div>
      <div ref={choices} id={listId} role="listbox" aria-label="Matching commands" className={s.commandChoices} hidden={!results.length}>
        {results.map((command, index) => <button key={command.id} type="button" role="option" tabIndex={-1}
          id={`${id}-option-${index}`} aria-selected={index === selected} className={s.commandChoice}
          onClick={() => select(command)}>
          {command.section ? <UserRound size={16} aria-hidden="true" /> : <FileIcon file={command.file} />}
          <span>{command.title}<small>{command.file.filename}</small></span>
          <CornerDownLeft size={15} aria-hidden="true" />
        </button>)}
      </div>
      {!results.length && <p className={s.commandEmpty} role="status">No matching commands.</p>}
    </dialog>
  </>;
}
