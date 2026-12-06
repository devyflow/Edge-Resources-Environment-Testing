import { useEffect, useRef, useState, type RefObject } from "react";
import type { EngineerProject } from "@/lib/engineer-project-store";
import s from "./engineering-workspace.module.css";

export function projectMarkdown(project: EngineerProject) {
  const { name, summary, role, period, stack, sourceUrl, liveUrl, overviewTitle, overview, technicalFocus, architecture, decision, workflow, contributions, faq } = project;
  const section = (title: string, lines: string[]) => lines.some(line => line.trim()) ? ["", `## ${title}`, ...lines.filter(Boolean)] : [];
  return [
    `# ${name}`, "", summary,
    ...[role && `- **Role:** ${role}`, period && `- **Period:** ${period}`, stack.length ? `- **Stack:** ${stack.join(", ")}` : ""].filter(Boolean),
    ...section("Links", [liveUrl && `- [Live demo](${liveUrl})`, sourceUrl && `- [Source code](${sourceUrl})`]),
    ...section(overviewTitle || "Overview", [overview, technicalFocus]),
    ...section("Implementation decision", [decision.title && `### ${decision.title}`, decision.detail, decision.tradeoff,
      decision.url && `- [${decision.label || "Evidence"}](${decision.url})`]),
    ...section("Contribution", contributions.map(item => `- ${item}`)),
    ...section("Workflow", [...workflow.map((item, index) => `${index + 1}. ${item}`), architecture]),
    ...section("FAQ", faq.flatMap(item => [`### ${item.question}`, item.answer])),
  ].join("\n");
}

function syntax(line: string) {
  return line.startsWith("#") ? "heading" : /^(?:-|\d+\.) /.test(line) ? "list" : "text";
}

type MapLine = { top: number; height: number; width: number; tone: string };

function MarkdownMinimap({ code, pane, source }: {
  code: RefObject<HTMLElement | null>; pane: RefObject<HTMLElement | null>; source: string;
}) {
  const [lines, setLines] = useState<MapLine[]>([]);
  const [view, setView] = useState({ offset: 0, extent: 0, height: 0 });
  const minimap = useRef<HTMLElement>(null);

  useEffect(() => {
    const scroll = pane.current;
    const text = code.current;
    const map = minimap.current;
    if (!scroll || !text || !map) return;
    let frame = 0;
    let tracking = false;
    const readView = () => {
      const height = scroll.clientHeight;
      const full = scroll.scrollHeight;
      const extent = full ? height / full : 1;
      const offset = full > height ? scroll.scrollTop / (full - height) : 0;
      setView(current => current.offset === offset && current.extent === extent && current.height === height ? current : { offset, extent, height });
    };
    function measure() {
      if (!scroll || !text || !map) return;
      // The container query hides the minimap in narrow editors.
      const visible = map.getClientRects().length > 0;
      if (visible !== tracking) {
        if (visible) scroll.addEventListener("scroll", onScroll, { passive: true });
        else scroll.removeEventListener("scroll", onScroll);
        tracking = visible;
      }
      cancelAnimationFrame(frame);
      if (!visible) return;
      const bounds = scroll.getBoundingClientRect();
      const full = scroll.scrollHeight;
      if (!full) return;
      const lineHeight = Number.parseFloat(getComputedStyle(text).lineHeight) || 22;
      setLines(Array.from(text.children).flatMap(row => {
        const value = row.firstElementChild?.textContent?.trim();
        if (!value) return [];
        const rect = row.getBoundingClientRect();
        const count = Math.max(1, Math.round(rect.height / lineHeight));
        return Array.from({ length: count }, (_, index) => ({
          top: (rect.top - bounds.top + scroll.scrollTop + index * lineHeight) / full * 100,
          height: Math.min(.46, lineHeight / full * 28),
          width: Math.min(94, Math.ceil(value.length / count) * 1.1 + 5),
          tone: row.getAttribute("data-syntax") ?? "text",
        }));
      }));
      readView();
    }
    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(readView);
    }
    const resize = new ResizeObserver(measure);
    resize.observe(scroll);
    resize.observe(text);
    scroll.addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(frame); resize.disconnect(); scroll.removeEventListener("scroll", onScroll); };
  }, [code, pane, source]);

  const extent = Math.max(0, Math.min(1, view.extent));
  const offset = Math.max(0, Math.min(1, view.offset));
  return <aside ref={minimap} className={s.minimap} aria-label="Markdown minimap" style={{ blockSize: view.height || undefined }}>
    <div className={s.minimapPlot}>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        {lines.map((line, index) => <rect key={index} data-syntax={line.tone} x="0" y={line.top} width={line.width} height={line.height} />)}
      </svg>
      <div aria-hidden="true" className={s.minimapSelection} style={{ top: offset * (1 - extent) * 100 + "%", height: extent * 100 + "%" }} />
      <input aria-label="Scroll Markdown source" title="Scroll Markdown source" type="range" min={0} max={1000} step={10}
        value={Math.round(offset * 100) * 10} aria-valuetext={Math.round(offset * 100) + "% scrolled"} disabled={extent >= 1}
        onChange={event => {
          if (!pane.current) return;
          const next = Number(event.currentTarget.value) / 1000;
          pane.current.scrollTop = next * (pane.current.scrollHeight - pane.current.clientHeight);
        }} />
    </div>
  </aside>;
}

function inlineSource(line: string) {
  return line.split(/(\[[^\]]+\]\([^\s)]+\)|\*\*[^*]+\*\*)/g).map((token, index) => {
    if (token.startsWith("[")) {
      const separator = token.indexOf("](");
      if (separator >= 0) return <span key={index} className={s.sourceLink}>{token.slice(0, separator + 2)}<span className={s.sourceUrl}>{token.slice(separator + 2, -1)}</span>)</span>;
    }
    return token.startsWith("**") && token.endsWith("**") ? <span key={index} className={s.sourceStrong}>{token}</span> : token;
  });
}

export default function WorkMarkdown({ source, filename, pane }: {
  source: string; filename: string; pane: RefObject<HTMLElement | null>;
}) {
  const code = useRef<HTMLElement>(null);
  return <div className={s.sourceShell}>
    <pre className={s.sourceCode} aria-label={`${filename} Markdown source`}><code ref={code}>{source.split("\n").map((line, index) =>
      <span key={index} className={s.sourceLine} data-syntax={syntax(line)} data-line={index + 1}><span>{inlineSource(line || " ")}</span></span>
    )}</code></pre>
    <MarkdownMinimap code={code} pane={pane} source={source} />
  </div>;
}
