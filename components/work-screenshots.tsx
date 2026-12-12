"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Monitor, Smartphone, X } from "lucide-react";
import type { Screenshot } from "@/lib/work-media";
import ResponsivePhoto from "./responsive-photo";
import s from "./engineering-workspace.module.css";

const phoneQuery = "(max-width: 820px)";
const phoneViewport = () => matchMedia(phoneQuery).matches;
const serverViewport = () => false;
function subscribeToViewport(onChange: () => void) {
  const media = matchMedia(phoneQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export default function WorkScreenshots({ shots, id = "screenshots", mobile, preferPhone }: { shots: readonly Screenshot[]; id?: string; mobile?: Screenshot; preferPhone?: boolean }) {
  const [selected, setSelected] = useState(0);
  const [device, setDevice] = useState<"phone" | "desktop" | null>(null);
  const narrow = useSyncExternalStore(subscribeToViewport, phoneViewport, serverViewport);
  const phone = Boolean(mobile && (device ? device === "phone" : preferPhone && narrow));
  const [expanded, setExpanded] = useState(false);
  const zoom = useRef<HTMLDialogElement>(null);
  const zoomTitle = `${id}-caption`;
  const index = selected < shots.length ? selected : 0;
  const shot = phone && mobile ? mobile : shots[index];
  if (!shot) return null;
  const step = (offset: number) => setSelected((index + offset + shots.length) % shots.length);
  const portrait = shot.height > shot.width;
  return <section className={s.section} aria-labelledby={id}>
    <div className={s.galleryHeading}>
      <h2 id={id}>Screenshots</h2>
      {mobile && <div className={s.galleryDevices} role="group" aria-label="Screenshot device">
        <button type="button" aria-pressed={!phone} onClick={() => setDevice("desktop")}><Monitor size={15} aria-hidden="true" />Desktop</button>
        <button type="button" aria-pressed={phone} onClick={() => setDevice("phone")}><Smartphone size={15} aria-hidden="true" />Mobile</button>
      </div>}
    </div>
    <figure className={s.gallery} data-portrait={portrait}>
      <div className={s.galleryFrame}>
        <ResponsivePhoto className={s.galleryPhoto} src={shot.src} alt={shot.alt} width={shot.width} height={shot.height}
          sizes={portrait ? `(max-width: 420px) 90vw, ${Math.min(shot.width, 370)}px` : "(max-width: 820px) 92vw, 900px"} />
        <button className={s.galleryImage} type="button" aria-label="Enlarge screenshot" title="Enlarge screenshot" onClick={() => {
          if (!zoom.current?.open) { zoom.current?.showModal(); setExpanded(true); }
        }}>
          <span className={s.galleryExpand}><Maximize2 size={15} aria-hidden="true" /></span>
        </button>
      </div>
      <figcaption className={s.galleryCaption}>
        <span aria-live="polite">{shot.caption}</span>
        {!phone && shots.length > 1 && <div className={s.galleryStep} role="group" aria-label="Screenshot navigation">
          <button className={s.icon} type="button" title="Previous screenshot" aria-label="Previous screenshot" onClick={() => step(-1)}><ChevronLeft size={17} aria-hidden="true" /></button>
          <span aria-live="polite">{index + 1} / {shots.length}</span>
          <button className={s.icon} type="button" title="Next screenshot" aria-label="Next screenshot" onClick={() => step(1)}><ChevronRight size={17} aria-hidden="true" /></button>
        </div>}
      </figcaption>
    </figure>
    <dialog ref={zoom} className={s.galleryDialog} aria-labelledby={zoomTitle} onClose={() => setExpanded(false)}
      onClick={event => { if (event.currentTarget === event.target) event.currentTarget.close(); }}>
      <div className={s.galleryDialogBar}><p id={zoomTitle}>{shot.caption}</p>
        <button className={s.icon} type="button" title="Close screenshot" aria-label="Close screenshot" onClick={() => zoom.current?.close()}><X size={18} aria-hidden="true" /></button>
      </div>
      {expanded && <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} />}
    </dialog>
  </section>;
}
