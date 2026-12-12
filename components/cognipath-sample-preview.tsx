import { useState } from "react";
import { ClipboardList, History } from "lucide-react";
import s from "./cognipath-sample-preview.module.css";

const cases = [
  { id: "CP-1042", stage: "MRI", priority: "High", factor: "Lower screening score" },
  { id: "CP-1041", stage: "Biomarkers", priority: "High", factor: "Lower screening score" },
  { id: "CP-1043", stage: "Screening", priority: "Medium", factor: "Lower screening score" },
  { id: "CP-1047", stage: "PET", priority: "Low", factor: "Higher screening score" },
] as const;
const stages = ["Screening", "Biomarkers", "MRI", "PET"];
const audit = [
  { stage: "Screening", event: "Case opened", detail: "A fictional referral entered the review queue." },
  { stage: "Biomarkers", event: "Evidence recorded", detail: "The sample report was added with its finding marked indeterminate." },
  { stage: "MRI", event: "Report reviewed", detail: "The reviewer logged the report and recorded a reason for advancing the case." },
  { stage: "PET", event: "Review recorded", detail: "The reviewer documented a specialist referral and closed the fictional case." },
];

export default function CognipathSamplePreview() {
  const [view, setView] = useState<"queue" | "audit">("queue");
  const [stage, setStage] = useState("");
  const [caseId, setCaseId] = useState<string>(cases[0].id);
  const filtered = cases.filter(item => !stage || item.stage === stage);
  const selected = filtered.find(item => item.id === caseId) ?? filtered[0];

  return <div className={s.sample} role="region" aria-label="CogniPath sample workspace">
    <header className={s.brand}>
      <span><img src="/project-marks/cognipath.svg" alt="" width={28} height={28} />CogniPath</span>
      <small>Synthetic data</small>
    </header>
    <div className={s.switcher} role="group" aria-label="Sample view">
      <button type="button" aria-pressed={view === "queue"} onClick={() => setView("queue")}><ClipboardList size={16} aria-hidden="true" />Review queue</button>
      <button type="button" aria-pressed={view === "audit"} onClick={() => setView("audit")}><History size={16} aria-hidden="true" />Audit log</button>
    </div>
    <div className={s.body}>
      {view === "queue" ? <>
        <div className={s.heading}>
          <h2>Case register</h2>
          <div className={s.stageFilter}>
            <label htmlFor="cognipath-sample-stage">Stage</label>
            <select id="cognipath-sample-stage" value={stage} onChange={event => setStage(event.target.value)}>
              <option value="">All stages</option>
              {stages.map(name => <option key={name}>{name}</option>)}
            </select>
          </div>
        </div>
        <div className={s.queue}>
          <ul className={s.cases} aria-label="Fictional cases">
            {filtered.map(item => <li key={item.id}><button type="button" aria-pressed={item.id === selected.id} onClick={() => setCaseId(item.id)}>
              <span><strong>{item.id}</strong><small>{item.stage}</small></span>
              <span className={s.priority} data-priority={item.priority}>{item.priority}</span>
            </button></li>)}
          </ul>
          <section className={s.record} aria-label="Selected case" aria-live="polite">
            <h3>{selected.id}</h3>
            <dl>
              <div><dt>Current stage</dt><dd>{selected.stage}</dd></div>
              <div><dt>Review priority</dt><dd>{selected.priority}</dd></div>
              <div><dt>Leading model factor</dt><dd>{selected.factor}</dd></div>
            </dl>
          </section>
        </div>
      </> : <>
        <div className={s.heading}><h2>Decision trail</h2><strong className={s.caseNumber}>CP-1051</strong></div>
        <ol className={s.audit}>
          {audit.map(item => <li key={item.stage}><span>{item.stage}</span><div><strong>{item.event}</strong><p>{item.detail}</p></div></li>)}
        </ol>
      </>}
    </div>
  </div>;
}
