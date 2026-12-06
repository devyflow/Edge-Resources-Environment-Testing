"use client";

import { useRef, useState } from "react";
import { Share2, X } from "lucide-react";
import type { ProjectCardData } from "@/lib/project-share";
import ProjectShareActions from "./project-share-actions";
import ProjectShareCard from "./project-share-card";
import s from "./project-share.module.css";
import workspace from "./engineering-workspace.module.css";

export default function ProjectShareDialog({ card }: { card: ProjectCardData }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className={workspace.icon} aria-label="Share project card" title="Share project card" aria-haspopup="dialog" onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
      <Share2 size={16} aria-hidden="true" />
    </button>
    <dialog ref={dialog} className={s.dialog} aria-label="Share project card" onClose={() => setOpen(false)}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className={s.dialogInner}>
        <header><h2>Share project card</h2><button type="button" className={workspace.icon} aria-label="Close share card" title="Close share card" onClick={() => dialog.current?.close()}>
          <X size={19} aria-hidden="true" />
        </button></header>
        {open && <><ProjectShareCard card={card} /><ProjectShareActions card={card} /></>}
      </div>
    </dialog>
  </>;
}
