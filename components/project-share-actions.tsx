"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Download, Share2 } from "lucide-react";
import { projectSharePath, type ProjectCardData } from "@/lib/project-share";
import { renderProjectCardPng } from "@/lib/project-card-image";
import s from "./project-share.module.css";

export default function ProjectShareActions({ card }: { card: ProjectCardData }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [nativeShare, setNativeShare] = useState(false);
  const [fileShare, setFileShare] = useState(false);
  const [png, setPng] = useState<File | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState("");
  const link = useRef<HTMLInputElement>(null);
  const shareUrl = () => new URL(projectSharePath(card.slug), window.location.origin).href;

  useEffect(() => { setNativeShare(typeof navigator.share === "function"); }, []);
  useEffect(() => { if (fallbackUrl) { link.current?.focus(); link.current?.select(); } }, [fallbackUrl]);
  useEffect(() => {
    if (typeof navigator.share !== "function" || !navigator.canShare?.({ files: [new File([""], "card.png", { type: "image/png" })] })) return;
    let stopped = false;
    setFileShare(true);
    void renderProjectCardPng(card, new URL(projectSharePath(card.slug), location.origin).href).then(blob => {
      if (!stopped) setPng(new File([blob], card.slug + "-project-card.png", { type: "image/png" }));
    }).catch(() => { if (!stopped) setFileShare(false); });
    return () => { stopped = true; };
  }, [card]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl());
      setFallbackUrl("");
      setMessage("Card link copied.");
    } catch {
      setFallbackUrl(shareUrl());
      setMessage("Select and copy the card link below.");
    }
  }

  async function share(file?: File) {
    try {
      const base = { title: card.title, url: shareUrl() };
      await navigator.share(file ? { ...base, files: [file] } : base);
    }
    catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      if (file) setMessage("Image sharing is unavailable. Download the PNG instead.");
      else await copyLink();
    }
  }

  async function download() {
    setBusy(true);
    setMessage("");
    try {
      const blob = png ?? await renderProjectCardPng(card, shareUrl());
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = card.slug + "-project-card.png";
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch { setMessage("Could not create the PNG. Try again."); }
    finally { setBusy(false); }
  }

  return <div className={s.actions}>
    {nativeShare && <button type="button" onClick={() => share()}><Share2 size={16} aria-hidden="true" />Share card</button>}
    {fileShare && <button type="button" disabled={!png} onClick={() => { if (png) void share(png); }}><Share2 size={16} aria-hidden="true" />Share PNG</button>}
    <button type="button" onClick={copyLink}><Copy size={16} aria-hidden="true" />Copy card link</button>
    <button type="button" className={s.primary} disabled={busy} onClick={download}><Download size={16} aria-hidden="true" />{busy ? "Creating PNG..." : "Download PNG"}</button>
    {fallbackUrl && <input ref={link} type="url" aria-label="Card URL" className={s.copyFallback} readOnly value={fallbackUrl} />}
    {message && <p role="status">{message}</p>}
  </div>;
}
