"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2, UserRound } from "lucide-react";
import { shouldUseSupabaseContent, uploadSupabaseAsset } from "@/lib/content-store";
import s from "./work-portrait-editor.module.css";

const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const portraitSize = 800;

async function cropPortrait(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const length = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = Math.min(length, portraitSize);
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("This browser could not prepare the photo.");
    ctx.fillStyle = "#25252d";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, (bitmap.width - length) / 2, (bitmap.height - length) / 2, length, length, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally { bitmap.close(); }
}

export default function WorkPortraitEditor({ value, disabled, onChange, onBusyChange }: {
  value: string; disabled: boolean; onChange: (value: string) => void; onBusyChange: (busy: boolean) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function updatePortrait(file: File) {
    setError("");
    if (!imageTypes.includes(file.type) || file.size > 10 * 1024 * 1024 || !file.size) {
      setError("Choose a JPG, PNG, or WebP no larger than 10 MB.");
      return;
    }
    setBusy(true);
    onBusyChange(true);
    try {
      const canvas = await cropPortrait(file);
      if (shouldUseSupabaseContent()) {
        const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
          result => result ? resolve(result) : reject(new Error("Could not prepare the photo.")), "image/jpeg", .85,
        ));
        onChange(await uploadSupabaseAsset(new File([blob], "work-portrait.jpg", { type: "image/jpeg" }), "profile"));
      } else {
        const image = canvas.toDataURL("image/jpeg", .85);
        if (image.length > 1_000_000) throw new Error("That crop is too large for local storage.");
        onChange(image);
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not read this image.");
    } finally {
      setBusy(false);
      onBusyChange(false);
    }
  }

  return <section className={s.editor} aria-labelledby="work-portrait-heading" aria-busy={busy}>
    <div className={s.thumbnail}>
      {value ? <img src={value} width={80} height={80} alt="Current Work portrait crop" /> : <UserRound size={30} aria-hidden="true" />}
    </div>
    <div className={s.fields}>
      <h2 id="work-portrait-heading">Work overview portrait</h2>
      <p>Beside your name. JPG, PNG, or WebP; square crop, ideally 800 × 800.</p>
      <input ref={fileInput} type="file" accept={imageTypes.join(",")} aria-label="Work portrait photo" hidden disabled={busy || disabled} onChange={event => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (file && !busy && !disabled) void updatePortrait(file);
      }} />
      <div className={s.actions}>
        <button type="button" disabled={busy || disabled} onClick={() => fileInput.current?.click()}><ImagePlus size={17} aria-hidden="true" />{busy ? "Preparing photo..." : value ? "Replace photo" : "Upload photo"}</button>
        {value && <button type="button" disabled={busy || disabled} onClick={() => { setError(""); onChange(""); }}><Trash2 size={16} aria-hidden="true" />Remove photo</button>}
      </div>
      {error && <p className={s.error} role="alert">{error}</p>}
    </div>
  </section>;
}
