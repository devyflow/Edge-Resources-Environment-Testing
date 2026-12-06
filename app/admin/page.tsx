"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { readStudioDraft, studioDraftKey, writeStudioDraft } from "@/lib/studio-draft";
import {
  Aperture,
  Camera,
  Code2,
  Download,
  Eye,
  Home,
  Lock,
  LogOut,
  RotateCcw,
  Save,
  Upload
} from "lucide-react";
import EngineerProjectEditor from "@/components/engineer-project-editor";
import EngineeringToolsEditor from "@/components/engineering-tools-editor";
import PortfolioProfileEditor from "@/components/portfolio-profile-editor";
import WorkPortraitEditor from "@/components/work-portrait-editor";
import PhotographyEditor from "@/components/photography-editor";
import PwaInstallButton from "./pwa-install-button";
import {
  getSupabaseUser,
  hasPasscode,
  isConfiguredAdminEmail,
  isSignedIn,
  loadPortfolioData,
  mergeData,
  savePortfolioData,
  setPasscode,
  setSignedIn,
  shouldUseSupabaseContent,
  signOutSupabaseAdmin,
  verifyPasscode
} from "@/lib/content-store";
import { defaultData } from "@/lib/default-data";
import { engineeringProjectsRevision, upgradeEngineerProjects } from "@/lib/engineer-project-store";
import { initialHomeExperience, shutterEntryEnabled } from "@/lib/home-content";
import { initialPhotography, normalizePhotography } from "@/lib/photography-content";
import { initialEngineeringContent, normalizeEngineering, validateWorkActivity, type WorkActivitySettings } from "@/lib/engineering-content";
import type { PortfolioData } from "@/lib/types";
import WorkActivityEditor from "./work-activity-editor";
import s from "./admin.module.css";

type StudioTab = "home" | "engineering" | "photography";

const destinations = [
  { id: "home" as const, label: "Home", path: "/", icon: Home, note: "Profile, identity, and layout" },
  { id: "engineering" as const, label: "Engineering", path: "/engineering", icon: Code2, note: "Projects, tools, and evidence" },
  { id: "photography" as const, label: "Photography", path: "/photography", icon: Camera, note: "Archive and profile" }
];

function completeData(data: PortfolioData): PortfolioData {
  return {
    ...data,
    homeExperience: data.homeExperience ?? initialHomeExperience(),
    engineerProjects: upgradeEngineerProjects(data.engineerProjects, data.engineerProjectsRevision),
    engineerProjectsRevision: engineeringProjectsRevision,
    engineering: normalizeEngineering(data.engineering ?? initialEngineeringContent()),
    photography: normalizePhotography(data.photography)
  };
}

function LoginScreen({ onSignedIn }: { onSignedIn: () => void }) {
  const [creating] = useState(() => !hasPasscode());
  const [passcode, setPasscodeValue] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [status, setStatus] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("");
    try {
      if (creating) {
        if (passcode.length < 6) throw new Error("Use at least six characters.");
        if (passcode !== confirmation) throw new Error("The passcodes do not match.");
        await setPasscode(passcode);
      } else {
        if (!(await verifyPasscode(passcode))) throw new Error("That passcode is not correct.");
        setSignedIn(true);
      }
      onSignedIn();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Sign-in failed.");
    }
  }

  return (
    <main className={s.loginPage}>
      <form className={s.loginPanel} onSubmit={submit}>
        <Aperture size={42} strokeWidth={1.25} />
        <span className={s.eyebrow}>LOCAL STUDIO</span>
        <h1>{creating ? "Create your studio passcode." : "Open the studio."}</h1>
        <p>This development-only passcode protects editing in this browser. Production uses Supabase and MFA.</p>
        <label><span>Passcode</span><input type="password" value={passcode} onChange={(event) => setPasscodeValue(event.target.value)} required /></label>
        {creating && <label><span>Confirm passcode</span><input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required /></label>}
        {status && <p className={s.error} role="alert">{status}</p>}
        <button type="submit"><Lock size={17} />{creating ? "Create and enter" : "Enter studio"}</button>
        <Link href="/"><Eye size={16} />Open current experience</Link>
      </form>
    </main>
  );
}

export default function AdminPage() {
  const [ready, setReady] = useState(false);
  const [remoteMode, setRemoteMode] = useState(false);
  const [signedIn, setSignedInState] = useState(false);
  const [tab, setTab] = useState<StudioTab>("home");
  const [data, setData] = useState<PortfolioData | null>(null);
  const [status, setStatus] = useState("Saved");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [draftWarning, setDraftWarning] = useState("");
  const draftKey = useRef("");
  const revision = useRef(0);

  useEffect(() => {
    async function boot() {
      const usesSupabase = shouldUseSupabaseContent();
      let account = "local";
      setRemoteMode(usesSupabase);
      if (usesSupabase) {
        const user = await getSupabaseUser();
        setSignedInState(Boolean(user && isConfiguredAdminEmail(user.email)));
        if (!user || !isConfiguredAdminEmail(user.email)) {
          window.location.replace("/admin/login");
          return;
        }
        account = user.id;
      } else {
        setSignedInState(isSignedIn());
      }
      draftKey.current = studioDraftKey(account);
      let recovered: PortfolioData | null = null;
      try {
        recovered = readStudioDraft(sessionStorage, draftKey.current);
        const savedTab = sessionStorage.getItem("devyflow-studio-section");
        if (savedTab === "home" || savedTab === "engineering" || savedTab === "photography") setTab(savedTab);
      } catch { /* Storage is optional. */ }
      setData(completeData(recovered ?? await loadPortfolioData()));
      if (recovered) { setDirty(true); setStatus("Recovered unsaved draft"); }
      setReady(true);
    }
    void boot();
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem("devyflow-studio-section", tab); } catch {}
  }, [ready, tab]);

  useEffect(() => {
    if (!dirty || !data || !draftKey.current) return;
    try {
      const saved = writeStudioDraft(sessionStorage, draftKey.current, data);
      setDraftWarning(saved ? "" : "Device draft backup is unavailable. Save before leaving the studio.");
    } catch { setDraftWarning("Device draft backup is unavailable. Save before leaving the studio."); }
  }, [data, dirty]);

  useEffect(() => {
    if (!dirty && !uploading) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, uploading]);

  function updateData(updater: (draft: PortfolioData) => void) {
    setData((current) => {
      if (!current) return current;
      const draft = JSON.parse(JSON.stringify(current)) as PortfolioData;
      updater(draft);
      revision.current += 1;
      setDirty(true);
      setStatus("Unsaved changes");
      return draft;
    });
  }

  async function saveAll(message = "Saved") {
    if (!data || saving || uploading) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.profile.email.trim())) {
      setStatus("Enter a valid engineering contact email.");
      return;
    }
    try {
      validateWorkActivity(data.engineering?.activity);
      const savedRevision = revision.current;
      setSaving(true);
      setStatus("Saving...");
      const next = completeData({ ...data, profile: { ...data.profile, email: data.profile.email.trim() } });
      await savePortfolioData(next);
      if (revision.current === savedRevision) {
        setData(next);
        setDirty(false);
        try { sessionStorage.removeItem(draftKey.current); } catch {}
        setStatus(message);
      } else setStatus("Unsaved changes");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    if (dirty && !window.confirm("Sign out and discard your unsaved draft?")) return;
    try { sessionStorage.removeItem(draftKey.current); } catch {}
    if (remoteMode) {
      await signOutSupabaseAdmin();
      window.location.assign("/admin/login");
      return;
    }
    setSignedIn(false);
    setSignedInState(false);
  }

  function downloadBackup() {
    if (!data) return;
    const blob = new Blob([JSON.stringify(completeData(data), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `devyflow-studio-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importBackup(file: File) {
    try {
      const incoming = JSON.parse(await file.text()) as Partial<PortfolioData>;
      setData(completeData(mergeData(defaultData, incoming)));
      revision.current += 1;
      setDirty(true);
      setStatus("Backup loaded. Review it, then save.");
    } catch {
      setStatus("That backup file could not be read.");
    }
  }

  if (!ready || !data) return <main className={s.loading}>Preparing studio...</main>;
  if (!signedIn) return remoteMode ? <main className={s.loading}>Verifying secure session...</main> : <LoginScreen onSignedIn={() => setSignedInState(true)} />;

  const engineeringProjects = upgradeEngineerProjects(data.engineerProjects, data.engineerProjectsRevision);
  const engineering = normalizeEngineering(data.engineering);
  const photography = normalizePhotography(data.photography);
  const activeIndex = destinations.findIndex((item) => item.id === tab);
  const activeDestination = destinations[activeIndex] ?? destinations[0];
  const previewPath = activeDestination.path;

  return (
    <div className={s.studio} data-area={tab}>
      <header className={s.topbar}>
        <button type="button" className={s.brand} disabled={uploading} onClick={() => setTab("home")} aria-label="Studio home"><Aperture size={25} /><span>DevyFlow Studio</span></button>
        <div className={s.topActions}>
          <span className={s.saveState} data-dirty={dirty} role="status">{uploading ? "Uploading photo..." : status}</span>
          <PwaInstallButton />
          <button type="button" onClick={() => void saveAll()} disabled={saving || uploading}><Save size={17} />{saving ? "Saving..." : "Save all"}</button>
          <Link href={previewPath} target="_blank" rel="noopener noreferrer" aria-label={`Preview ${activeDestination.label} in a separate window`} title="Open saved website in a separate window; studio stays open"><Eye size={17} />Preview</Link>
          <button type="button" className={s.iconButton} disabled={saving || uploading} onClick={() => void signOut()} aria-label="Sign out" title="Sign out"><LogOut size={18} /></button>
        </div>
      </header>

      <div className={s.workspace}>
        <aside className={s.sidebar}>
          <div className={s.modeLabel}><span>CONTROL ROOM</span><b>{String(activeIndex + 1).padStart(2, "0")} / 03</b></div>
          <nav aria-label="Studio sections">
            {destinations.map((item, index) => <button key={item.id} type="button" disabled={uploading} data-active={tab === item.id} onClick={() => setTab(item.id)}>
              <span>{String(index + 1).padStart(2, "0")}</span><item.icon size={19} /><div><strong>{item.label}</strong><small>{item.note}</small></div>
            </button>)}
          </nav>
          <div className={s.sidebarStatus}><span className={s.liveDot} />{remoteMode ? "PRODUCTION CONTENT" : "LOCAL PREVIEW DATA"}</div>
        </aside>

        <main className={s.editor}>
          {draftWarning && <p role="alert" className={s.draftWarning}>{draftWarning}</p>}
          {tab === "home" && <section className={s.homePanel}>
            <header className={s.panelHeader}><div><span className={s.eyebrow}>PORTFOLIO PROFILE</span><h1>Home and profile.</h1></div><Aperture size={64} strokeWidth={0.8} /></header>
            <div className={s.connectedField}><label><span>Shutter entry</span><select value={shutterEntryEnabled(data.homeExperience) ? "on" : "off"} onChange={event => {
              const enabled = event.target.value === "on";
              updateData(draft => { draft.homeExperience = { ...(draft.homeExperience ?? initialHomeExperience()), shutterEntryEnabled: enabled }; });
            }}><option value="off">Off: open Work directly</option><option value="on">On: show the shutter dial</option></select></label></div>
            <div className={s.routeList}>
              {destinations.map((item, index) => <article key={item.id}><span>{String(index + 1).padStart(2, "0")}</span><item.icon size={22} /><div><h2>{item.label}</h2><p>{item.note}</p></div><Link href={item.path} target="_blank" rel="noopener noreferrer"><Eye size={17} />Open</Link></article>)}
            </div>
            <PortfolioProfileEditor profile={data.profile} engineering={engineering} onProfileChange={(profile) => updateData((draft) => { draft.profile = profile; })} onEngineeringChange={(value) => updateData((draft) => { draft.engineering = value; })} />
            <section className={s.utilitySection}>
              <div><span className={s.eyebrow}>BACKUP</span><h2>Studio data</h2><p>Download a portable copy before large edits. Importing loads a reviewable draft and does not save automatically.</p></div>
              <div className={s.utilityActions}>
                <button type="button" onClick={downloadBackup}><Download size={17} />Download backup</button>
                <label><Upload size={17} />Import backup<input type="file" accept="application/json" onChange={(event) => { const file = event.target.files?.[0]; if (file) void importBackup(file); event.target.value = ""; }} /></label>
                <button type="button" onClick={() => { if (!window.confirm("Load the default content as an unsaved draft?")) return; revision.current += 1; setDirty(true); setData(completeData(defaultData)); setStatus("Unsaved changes"); }}><RotateCcw size={17} />Load defaults</button>
              </div>
            </section>
          </section>}

          {tab === "engineering" && <section className={s.contentPanel}>
            <header className={s.panelHeader}><div><span className={s.eyebrow}>THE ENGINEER</span><h1>Engineering portfolio.</h1><p>These controls feed the current selected-work cards and case-study pages.</p></div><Code2 size={54} strokeWidth={1} /></header>
            <WorkPortraitEditor value={engineering.homepage.workPortrait} disabled={saving} onBusyChange={setUploading}
              onChange={workPortrait => updateData(draft => {
                const current = normalizeEngineering(draft.engineering);
                draft.engineering = { ...current, homepage: { ...current.homepage, workPortrait } };
              })} />
            <div className={s.connectedField}><label><span>Public contact email</span><input type="email" value={data.profile.email} onChange={(event) => updateData((draft) => { draft.profile.email = event.target.value; })} /></label><small>Used by the Contact navigation, email link, and copy button.</small></div>
            <div className={s.connectedField}><label><span>Default engineering theme</span><select value={engineering.defaultTheme} onChange={(event) => updateData((draft) => { draft.engineering = { ...normalizeEngineering(draft.engineering), defaultTheme: event.target.value as "light" | "dark" }; })}><option value="light">Light</option><option value="dark">Dark</option></select></label><small>First-time visitors see this theme. Their own engineering preference is remembered afterward.</small></div>
            <WorkActivityEditor value={data.engineering?.activity ?? engineering.activity} onChange={(activity: WorkActivitySettings) => updateData(draft => {
              draft.engineering = { ...normalizeEngineering(draft.engineering), activity };
            })} />
            <EngineerProjectEditor value={engineeringProjects} onChange={(items) => updateData((draft) => { draft.engineerProjects = items; })} />
            <EngineeringToolsEditor value={engineering} onChange={(value) => updateData((draft) => { draft.engineering = value; })} />
          </section>}

          {tab === "photography" && <section className={`${s.contentPanel} ${s.photoPanel}`}>
            <header className={s.panelHeader}><div><span className={s.eyebrow}>BEYOND THE CODE</span><h1>Photography archive.</h1><p>Arrange the contact sheet, manage collections, and prepare each frame for the full-screen viewer.</p></div><Camera size={54} strokeWidth={1} /></header>
            <PhotographyEditor value={photography} onBusyChange={setUploading} onChange={(value) => updateData((draft) => { draft.photography = value; })} />
          </section>}
        </main>
      </div>
    </div>
  );
}
