import { useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ExternalLink, Maximize2, Minimize2, Monitor, RotateCw, Smartphone, ZoomIn, ZoomOut } from "lucide-react";
import { desktopPreview, phonePreview, previewScale, type WorkPreviewSample } from "@/lib/work-live-preview";
import type { Screenshot } from "@/lib/work-media";
import s from "./engineering-workspace.module.css";

const StoreSamplePreview = dynamic(() => import("./store-sample-preview"), {
  loading: () => <p className={s.liveUnavailable} role="status">Loading sample&hellip;</p>,
});
const CognipathSamplePreview = dynamic(() => import("./cognipath-sample-preview"), {
  loading: () => <p className={s.liveUnavailable} role="status">Loading sample&hellip;</p>,
});

type Device = "phone" | "desktop";

export default function WorkLivePreview({ name, demo, sample, screenshots, compact, expanded, onExpand }: {
  name: string;
  demo: { external: string; frame: string | null };
  sample: WorkPreviewSample | null;
  screenshots?: { phone?: Screenshot; desktop?: Screenshot };
  compact: boolean;
  expanded: boolean;
  onExpand: () => void;
}) {
  const [device, setDevice] = useState<Device>("phone");
  const [actualSize, setActualSize] = useState(false);
  const [reload, setReload] = useState(0);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const desktop = device === "desktop";
  const simulated = desktop || (!compact && !actualSize);
  const viewport = desktop ? desktopPreview : phonePreview;
  const scale = previewScale(size.width, size.height, viewport);
  const Sample = sample === "cognipath" ? CognipathSamplePreview : sample === "store-intelligence" ? StoreSamplePreview : null;
  const interactive = !!(Sample || demo.frame);
  const separateDashboard = demo.frame && demo.frame !== demo.external;
  const title = sample === "cognipath" ? "Queue sample" : sample === "store-intelligence" ? "Store sample" : separateDashboard ? "Simulator" : "Live demo";
  const externalLabel = sample === "store-intelligence" ? "Open full video analyzer in new tab" : separateDashboard ? "Open full dashboard in new tab" : "Open live demo in new tab";
  const still = !interactive && screenshots
    ? desktop ? screenshots.desktop ?? screenshots.phone : screenshots.phone ?? screenshots.desktop
    : undefined;
  const viewportStyle = simulated ? { ...viewport, transform: `scale(${scale})`, transformOrigin: "top left" } : undefined;

  useLayoutEffect(() => {
    const element = stage.current;
    if (!simulated || !element) return;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = element;
      setSize(current => current.width === width && current.height === height ? current : { width, height });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, [simulated, interactive]);

  return <aside id="work-live-preview" className={s.livePreview} data-static={Boolean(still)} aria-label={`${name} ${still ? "screenshot preview" : Sample ? "sample preview" : "live preview"}`}>
    <div className={s.liveToolbar}>
      <span className={s.liveTitle}>{!still && !Sample && <i aria-hidden="true" />} {still ? "Screenshot" : title}</span>
      {(interactive || (screenshots?.phone && screenshots.desktop)) && <div className={s.liveDevices} role="group" aria-label="Preview device">
        <button type="button" title="Phone preview" aria-label="Phone preview" aria-pressed={!desktop} onClick={() => setDevice("phone")}><Smartphone size={16} aria-hidden="true" /></button>
        <button type="button" title="Desktop preview" aria-label="Desktop preview" aria-pressed={desktop} onClick={() => setDevice("desktop")}><Monitor size={16} aria-hidden="true" /></button>
      </div>}
      <div className={s.liveActions}>
        {interactive && !desktop && !compact && <button type="button" title={actualSize ? "Fit entire phone" : "View phone at actual size"}
          aria-label={actualSize ? "Fit entire phone" : "View phone at actual size"} onClick={() => setActualSize(value => !value)}>
          {actualSize ? <ZoomOut size={16} aria-hidden="true" /> : <ZoomIn size={16} aria-hidden="true" />}
        </button>}
        {interactive && <button type="button" title="Reload demo" aria-label="Reload demo" onClick={() => setReload(n => n + 1)}><RotateCw size={15} aria-hidden="true" /></button>}
        {(interactive || still) && !compact && <button type="button" title={expanded ? "Restore split view" : "Expand preview"} aria-label={expanded ? "Restore split view" : "Expand preview"} onClick={onExpand}>
          {expanded ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
        </button>}
        {!still && <a href={demo.external} target="_blank" rel="noreferrer" aria-label={externalLabel} title={externalLabel}><ExternalLink size={16} aria-hidden="true" /></a>}
      </div>
    </div>
    {interactive ? <div className={s.liveStage} ref={stage}>
      <div className={s.liveDevice} data-device={device} data-simulated={simulated}
        style={simulated ? { width: viewport.width * scale, height: viewport.height * scale } : undefined}>
        {Sample ? <div className={s.liveSample} style={viewportStyle}><Sample key={reload} /></div> : demo.frame && <iframe key={reload} title={`${name} interactive demo`} src={demo.frame}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer"
          style={viewportStyle} />}
      </div>
    </div> : still ? <>
      <div className={s.liveStage} data-still="true">
        <img className={s.previewStill} src={still.src} alt={still.alt} width={still.width} height={still.height} />
      </div>
      <a className={s.previewDemoLink} href={demo.external} target="_blank" rel="noreferrer">Open live demo <ExternalLink size={14} aria-hidden="true" /></a>
    </> : <div className={s.liveUnavailable}>
      <Monitor size={26} aria-hidden="true" />
      <p>{name}&apos;s demo is available in a separate tab.</p>
      <a href={demo.external} target="_blank" rel="noreferrer">Open live demo <ExternalLink size={15} aria-hidden="true" /></a>
    </div>}
  </aside>;
}
