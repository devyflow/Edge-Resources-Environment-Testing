import { useState } from "react";
import { Download } from "lucide-react";
import s from "./store-sample-preview.module.css";

const sessions = {
  morning: { label: "Morning", visitors: 46, browsed: 35, queued: 22, sales: 17, zones: [23, 19, 12, 22] },
  afternoon: { label: "Afternoon", visitors: 72, browsed: 57, queued: 38, sales: 28, zones: [41, 32, 24, 38] },
} as const;
const zones = ["Front display", "Skincare", "Fragrance", "Checkout"];

export default function StoreSamplePreview() {
  const [session, setSession] = useState<keyof typeof sessions>("morning");
  const [zone, setZone] = useState("all");
  const data = sessions[session];
  const visibleZones = zones.map((label, i) => ({ label, visits: data.zones[i] })).filter(row => zone === "all" || row.label === zone);
  const funnel = [["Entered", data.visitors], ["Browsed", data.browsed], ["Queued", data.queued], ["Purchased", data.sales]] as const;
  const rows = [["Session", "View", "Metric", "Value"], ...funnel.map(([label, value]) => [data.label, "Funnel", label, value]), ...visibleZones.map(row => [data.label, "Zone", row.label, row.visits])];
  const csv = `data:text/csv;charset=utf-8,${encodeURIComponent(rows.map(row => row.join(",")).join("\r\n"))}`;

  return <div className={s.sample} aria-label="Store Intelligence sample dashboard">
    <header className={s.header}><span><img src="/project-marks/aislemetry.svg" width={23} height={23} alt="" /> Store Intelligence</span><small>Synthetic data</small></header>
    <div className={s.body}>
      <div className={s.actions}>
        <label>Session<select value={session} onChange={event => setSession(event.target.value as keyof typeof sessions)}>
          {Object.entries(sessions).map(([key, row]) => <option key={key} value={key}>{row.label}</option>)}
        </select></label>
        <a href={csv} download={`store-intelligence-${session}.csv`}><Download size={15} aria-hidden="true" /> Export CSV</a>
      </div>
      <dl className={s.metrics} aria-live="polite"><div><dt>Visitors</dt><dd>{data.visitors}</dd></div><div><dt>Purchases</dt><dd>{data.sales}</dd></div><div><dt>Conversion</dt><dd>{Math.round(data.sales / data.visitors * 100)}%</dd></div></dl>
      <div className={s.charts}>
        <section aria-label="Visitor funnel"><h2>Visitor funnel</h2><ul className={s.funnel}>{funnel.map(([label, value]) => <li key={label}>
          <span>{label}</span><meter min={0} max={data.visitors} value={value} aria-label={label} /><strong>{value}</strong>
        </li>)}</ul></section>
        <section aria-label="Zone activity"><div className={s.zoneHeading}><h2>Zone activity</h2><select value={zone} onChange={event => setZone(event.target.value)} aria-label="Filter by zone"><option value="all">All zones</option>{zones.map(label => <option key={label}>{label}</option>)}</select></div>
          <table><thead><tr><th scope="col">Zone</th><th scope="col">Visits</th></tr></thead><tbody>{visibleZones.map(row => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.visits}</td></tr>)}</tbody></table>
        </section>
      </div>
    </div>
  </div>;
}
