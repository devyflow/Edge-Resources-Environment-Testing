import type { ProjectCardData } from "./project-share";

function wrap(ctx: CanvasRenderingContext2D, value: string, width: number, max: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of value.trim().split(/\s+/)) {
    const next = line ? line + " " + word : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines.slice(0, max).map((text, i) => {
    const trim = ctx.measureText(text).width > width || (i === max - 1 && lines.length > max);
    if (!trim) return text;
    while (text && ctx.measureText(text + "\u2026").width > width) text = text.slice(0, -1);
    return text.trimEnd() + "\u2026";
  });
}

export async function renderProjectCardPng(card: ProjectCardData, shareUrl: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable.");
  let shot: HTMLImageElement | undefined;
  if (card.shot) {
    const candidate = new Image();
    candidate.src = card.shot.src;
    try { await candidate.decode(); shot = candidate; } catch { /* The text-only card remains downloadable. */ }
  }
  const inset = 42;
  const textWidth = shot ? 504 : 1100;
  const bodyFont = "system-ui, sans-serif";
  const monoFont = "Consolas, monospace";
  const draw = (value: string, x: number, y: number, color: string, font: string, width: number, lines = 1, lineHeight = 22) => {
    ctx.fillStyle = color;
    ctx.font = font;
    const text = wrap(ctx, value, width, lines);
    text.forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight, width));
    return y + text.length * lineHeight;
  };
  ctx.fillStyle = "#25252d";
  ctx.fillRect(0, 0, 1200, 630);
  ctx.fillStyle = "#37363f";
  ctx.fillRect(0, 0, 1200, 66);
  for (const [index, color] of ["#ef706c", "#f2bd5a", "#76c47e"].entries()) {
    ctx.beginPath();
    ctx.arc(inset + index * 21, 33, 6, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  draw("devyflow. / Engineering", 118, 40, "#f4eff9", "600 20px " + monoFont, 430);
  draw(card.author, inset, 118, "#9fc8ff", "19px " + monoFont, textWidth);
  const afterTitle = draw(card.title, inset, 179, "#fffaff", "700 47px " + bodyFont, textWidth, 2, 53);
  const afterSummary = draw(card.summary, inset, afterTitle + 2, "#e3dcea", "23px " + bodyFont, textWidth, 4, 32);
  draw(card.stack.join(" / "), inset, Math.min(413, afterSummary + 12), "#ffc984", "17px " + monoFont, textWidth, 2, 24);
  if (shot) {
    const width = 557;
    const height = 350;
    const scale = Math.min(width / shot.naturalWidth, height / shot.naturalHeight);
    const w = shot.naturalWidth * scale, h = shot.naturalHeight * scale;
    ctx.fillStyle = "#15161d";
    ctx.fillRect(601, 99, width, height);
    ctx.drawImage(shot, 601 + (width - w) / 2, 99 + (height - h) / 2, w, h);
  }
  ctx.fillStyle = "#37363f";
  ctx.fillRect(0, 475, 1200, 155);
  ctx.fillStyle = "#545060";
  ctx.fillRect(0, 475, 1200, 1);
  for (const [index, link] of [...card.links, { label: "Project card", href: shareUrl }].entries()) {
    const y = 516 + index * 40;
    draw(link.label, inset, y, "#e9e0f1", "600 18px " + bodyFont, 160);
    ctx.fillStyle = "#a9cfff";
    ctx.font = "18px " + monoFont;
    ctx.fillText(link.href, 209, y, 946);
  }
  return new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => {
    if (blob) resolve(blob);
    else reject(new Error("PNG export failed."));
  }, "image/png"));
}
