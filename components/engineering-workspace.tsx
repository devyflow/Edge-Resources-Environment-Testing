"use client";

import dynamic from "next/dynamic";
import VisitorCount from "./visitor-count";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Activity, ArrowLeft, ArrowRight, Award, BookOpen, Camera, ChevronRight, CodeXml, FileCode2, FileText, Folder, FolderOpen, Hash, House, Layers, Link2, Mail, Moon, Music2, PanelLeft, PanelRight, RotateCcw, Search, Sun, UserRound, Volume2, VolumeX, X } from "lucide-react";
import { selectWorkContent, workFiles, type WorkContent } from "@/lib/work-content";
import type { WorkCommand } from "@/lib/work-commands";
import { workHref, workKeyFromPath, type WorkFile, type WorkKey } from "@/lib/work-tabs";
import { projectCardData } from "@/lib/project-share";
import { chooseWorkView, workPageLink, workViewStorageKey, type WorkView } from "@/lib/work-view";
import { workDemoLinks } from "@/lib/work-live-preview";
import { phonePreviews, projectScreenshots } from "@/lib/work-media";
import { useExperience } from "./entry-experience-shell";
import WorkTabBar, { FileIcon, useWorkTabs } from "./work-tab-bar";
import WorkCommandPalette from "./work-command-palette";
import WorkMarkdown, { projectMarkdown } from "./work-markdown";
import Link from "./work-link";
import WorkMenus, { type WorkMenuItem } from "./work-menus";
import { WorkMenuClock, WorkNetworkStatus } from "./work-menu-status";
import s from "./engineering-workspace.module.css";

const ProjectShareDialog = dynamic(() => import("./project-share-dialog"));
const WorkLivePreview = dynamic(() => import("./work-live-preview"), {
  loading: () => <aside className={s.livePreview} aria-busy="true"><p className={s.liveUnavailable} role="status">Loading preview&hellip;</p></aside>,
});

const WorkContext = createContext<{ content: WorkContent; overviewCoverSizes: string } | null>(null);
export function useWorkContent() {
  const data = useContext(WorkContext);
  if (!data) throw new Error("Missing engineering workspace");
  return data.content;
}

export function useWorkCoverSizes() {
  return useContext(WorkContext)?.overviewCoverSizes ?? "100vw";
}

export default function EngineeringWorkspace({ initialContent, children }: { initialContent: WorkContent; children: ReactNode }) {
  const [content, setContent] = useState(initialContent);
  const [navigator, setNavigator] = useState<"auto" | "open" | "closed">("auto");
  const [narrow, setNarrow] = useState(false);
  const [compactPreview, setCompactPreview] = useState(true);
  const [previewVisibility, setPreviewVisibility] = useState<Partial<Record<string, boolean>>>({});
  const [expandedPreview, setExpandedPreview] = useState("");
  const [view, setView] = useState<WorkView>("ide");
  const [notice, setNotice] = useState("");
  const [projectViews, setProjectViews] = useState<Partial<Record<string, "source" | "rendered">>>({});
  const [linkedSection, setLinkedSection] = useState("");
  const [query, setQuery] = useState("");
  const [closedFolders, setClosedFolders] = useState<string[]>([]);
  const pathname = usePathname();
  const router = useRouter();
  const filePane = useRef<HTMLElement>(null);
  const viewSwitch = useRef<HTMLDivElement>(null);
  const compactReading = useRef<HTMLButtonElement>(null);
  const quickOpen = useRef<HTMLButtonElement>(null);
  const fileFilter = useRef<HTMLInputElement>(null);
  const photoDialog = useRef<HTMLDialogElement>(null);
  const lineDialog = useRef<HTMLDialogElement>(null);
  const lineField = useRef<HTMLInputElement>(null);
  const photoDestination = useRef("");
  const files = useMemo(() => workFiles(content), [content]);
  const session = useWorkTabs(files, workKeyFromPath(pathname));
  const file = session.active ? session.catalog.get(session.active) : null;
  const project = file?.kind === "project" ? content.projects.find(item => `project:${item.slug}` === file.key) : undefined;
  const projectPage = Boolean(project || file?.kind === "tool");
  const reading = view === "reading";
  const showSource = !reading && project && (projectViews[project.slug] ?? (linkedSection || compactPreview ? "rendered" : "source")) === "source";
  const demo = !reading && project ? workDemoLinks(project.liveUrl) : null;
  const liveSample = demo && !demo.frame && (project?.slug === "store-intelligence" || project?.slug === "cognipath") ? project.slug : null;
  const screenshots = demo && !demo.frame && !liveSample && project ? {
    desktop: projectScreenshots.get(project.slug)?.[0],
    phone: phonePreviews.get(`project:${project.slug}`),
  } : undefined;
  const previewLabel = screenshots?.desktop || screenshots?.phone ? "Screenshot preview" : liveSample === "cognipath" ? "Sample preview" : "Live preview";
  const previewOpen = !!(project && demo && (previewVisibility[project.slug] ?? !compactPreview) && (showSource || narrow));
  const previewExpanded = !!(previewOpen && project?.slug === expandedPreview);
  const folder = file?.kind === "tool" || file?.group === "tools" ? "Tools" : file?.kind === "index" || file?.kind === "project" ? "Engineering" : "Portfolio";
  const needle = query.trim().toLowerCase();
  const visibleFiles = needle ? files.filter(item => `${item.label} ${item.filename}`.toLowerCase().includes(needle)) : files;
  const { dark, toggleTheme, sound, toggleSound, music, toggleMusic, shutter, audioError } = useExperience();
  const navOpen = navigator === "open" || (navigator === "auto" && !narrow);
  const fullWidth = reading || navigator === "closed";
  const context = useMemo(() => ({
    content,
    overviewCoverSizes: fullWidth ? "100vw" : "(max-width: 820px) 100vw, calc(100vw - clamp(210px, 19vw, 270px))",
  }), [content, fullWidth]);
  const homeHref = session.active === "readme" ? "/" : "/engineering";
  const homeLabel = session.active === "readme" ? "Devyflow homepage" : "Devyflow Work overview";
  const markdown = useMemo(() => showSource && project ? projectMarkdown(project) : "", [showSource, project]);

  useLayoutEffect(() => {
    function syncView() {
      let savedView = null;
      try { savedView = localStorage.getItem(workViewStorageKey); } catch {}
      setView(chooseWorkView(new URLSearchParams(window.location.search).get("view"), savedView));
    }
    syncView();
    window.addEventListener("popstate", syncView);
    return () => window.removeEventListener("popstate", syncView);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useLayoutEffect(() => {
    const syncSection = () => {
      const hash = window.location.hash.slice(1);
      setLinkedSection(hash);
      const key = workKeyFromPath(window.location.pathname);
      if (hash && key?.startsWith("project:")) {
        const slug = key.slice(8);
        setProjectViews(current => ({ ...current, [slug]: "rendered" }));
        setPreviewVisibility(current => current[slug] ? { ...current, [slug]: false } : current);
      } else if (!hash && filePane.current) filePane.current.scrollTop = 0;
    };
    syncSection();
    window.addEventListener("hashchange", syncSection);
    return () => window.removeEventListener("hashchange", syncSection);
  }, [pathname]);

  useEffect(() => {
    if (!linkedSection || showSource) return;
    const section = document.getElementById(linkedSection);
    if (section && filePane.current?.contains(section)) section.scrollIntoView({ block: "start" });
  }, [linkedSection, pathname, showSource]);

  useLayoutEffect(() => {
    const media = matchMedia("(max-width: 820px)");
    const previewMedia = matchMedia("(max-width: 960px)");
    const change = () => { setNarrow(media.matches); setNavigator("auto"); };
    const previewChange = () => setCompactPreview(previewMedia.matches);
    change(); media.addEventListener("change", change);
    previewChange(); previewMedia.addEventListener("change", previewChange);
    return () => {
      media.removeEventListener("change", change);
      previewMedia.removeEventListener("change", previewChange);
    };
  }, []);
  useEffect(() => {
    setContent(initialContent);
    if (process.env.NODE_ENV !== "development") return;
    let disposed = false;
    let unsubscribe = () => {};
    void import("@/lib/content-store").then(({ isLocalStudioMode, loadLocalData }) => {
      if (disposed || !isLocalStudioMode()) return;
      const sync = () => { try { setContent(selectWorkContent(loadLocalData())); } catch {} };
      const storage = (e: StorageEvent) => { if (!e.key || e.key === "devyanshu-portfolio-data-v2") sync(); };
      sync(); window.addEventListener("storage", storage); window.addEventListener("portfolio-content-updated", sync);
      unsubscribe = () => { window.removeEventListener("storage", storage); window.removeEventListener("portfolio-content-updated", sync); };
    });
    return () => { disposed = true; unsubscribe(); };
  }, [initialContent]);

  function onAction(e: MouseEvent<HTMLDivElement>) {
    if (e.defaultPrevented || !(e.target instanceof Element) || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return;
    const hit = e.target.closest("a, button, summary");
    if (!hit || hit.closest("[data-experience-setting]")) return;
    shutter();
    if (!(hit instanceof HTMLAnchorElement) || hit.target === "_blank" || hit.origin !== location.origin) return;
    if ((hit.pathname === "/photography" || hit.pathname.startsWith("/photography/")) && photoDialog.current) {
      e.preventDefault();
      photoDestination.current = hit.pathname + hit.search + hit.hash;
      photoDialog.current.returnValue = "";
      photoDialog.current.showModal();
      return;
    }
    const key = workKeyFromPath(hit.pathname);
    if (key && session.catalog.has(key)) {
      session.remember(key);
      if (hit.hash && key.startsWith("project:")) {
        const slug = key.slice(8);
        setProjectViews(current => ({ ...current, [slug]: "rendered" }));
        if (narrow) setPreviewVisibility(current => current[slug] ? { ...current, [slug]: false } : current);
        setLinkedSection(hit.hash.slice(1));
      }
      if (narrow) setNavigator("auto");
    }
  }
  function group(title: string, rows: WorkFile[]) {
    return rows.length > 0 && <details className={s.navGroup} open={!closedFolders.includes(title)}>
      <summary onClick={event => {
        event.preventDefault();
        setClosedFolders(current => current.includes(title) ? current.filter(item => item !== title) : [...current, title]);
      }}><ChevronRight size={12} aria-hidden="true" /><Folder size={16} aria-hidden="true" />{title}</summary>
      {rows.map(f => <Link key={f.key} href={workHref(f.key)} title={f.filename}
        aria-current={f.key === session.active ? "page" : undefined}><FileIcon file={f} /><span>{f.label}</span></Link>)}
    </details>;
  }
  function openWorkFile(key: WorkKey, section?: WorkCommand["section"]) {
    session.remember(key);
    if (narrow) setNavigator("auto");
    const href = workHref(key);
    if (section) {
      router.push(`${href}#${section}`);
      if (pathname === href) document.getElementById(section)?.scrollIntoView();
    } else {
      router.push(href, { scroll: false });
    }
  }
  function selectProjectView(slug: string, view: "source" | "rendered") {
    if (view === "source" && window.location.hash) {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      setLinkedSection("");
    }
    setProjectViews(current => ({ ...current, [slug]: view }));
    if (filePane.current) filePane.current.scrollTop = 0;
  }
  function selectProjectPanel(panel: "rendered" | "source" | "demo") {
    if (!project) return;
    if (panel === "demo") {
      setPreviewVisibility(current => ({ ...current, [project.slug]: true }));
    } else {
      setPreviewVisibility(current => ({ ...current, [project.slug]: false }));
      if ((panel === "source") !== Boolean(showSource)) selectProjectView(project.slug, panel);
    }
  }
  function jumpToSection(section: string) {
    if (!project) return;
    if (narrow) setPreviewVisibility(current => ({ ...current, [project.slug]: false }));
    setProjectViews(current => ({ ...current, [project.slug]: "rendered" }));
    setLinkedSection(section);
    if (linkedSection === section) document.getElementById(section)?.scrollIntoView({ block: "start" });
    window.history.replaceState(window.history.state, "", `#${section}`);
  }
  function jumpToLine(line: number) {
    const pane = filePane.current;
    const row = pane?.querySelector<HTMLElement>(`[data-line="${line}"]`);
    if (!pane || !row) return;
    if (compactPreview || previewExpanded) {
      if (previewOpen) togglePreview();
    }
    requestAnimationFrame(() => {
      pane.focus({ preventScroll: true });
      row.scrollIntoView({ block: "center" });
      setNotice(`Line ${line}`);
    });
  }
  function togglePreview() {
    if (!project || !demo) return;
    if (!showSource && !narrow) selectProjectView(project.slug, "source");
    setPreviewVisibility(current => ({ ...current, [project.slug]: !previewOpen }));
    setExpandedPreview("");
  }
  function closeNavigator() {
    setNavigator("closed");
    document.getElementById(projectPage ? "work-project-files" : "work-navigator-toggle")?.focus();
  }
  function changeView(next: WorkView) {
    if (next === view) return;
    const url = new URL(window.location.href);
    if (url.searchParams.has("view") || url.searchParams.has("terminal")) {
      url.searchParams.delete("view");
      url.searchParams.delete("terminal");
      window.history.replaceState(window.history.state, "", url);
    }
    if (showSource && filePane.current) filePane.current.scrollTop = 0;
    try { localStorage.setItem(workViewStorageKey, next); } catch {}
    setNavigator("auto");
    setView(next);
    requestAnimationFrame(() => {
      const button = next === "ide" && narrow && projectPage ? compactReading.current
        : viewSwitch.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
      button?.focus({ preventScroll: true });
    });
  }

  async function copyPageLink() {
    try {
      await window.navigator.clipboard.writeText(workPageLink(new URL(window.location.href), view));
      setNotice("Page link copied");
    } catch { setNotice("Could not copy the link"); }
  }

  function moveTab(offset: number) {
    if (session.open.length < 2) return;
    const current = session.active ? session.open.indexOf(session.active) : -1;
    const next = current < 0 ? 0 : (current + offset + session.open.length) % session.open.length;
    openWorkFile(session.open[next]);
  }

  const menus: { label: string; items: WorkMenuItem[] }[] = [
    { label: "File", items: [
      { label: "Quick Open…", icon: FileCode2, select: () => quickOpen.current?.click(), shortcut: "Ctrl / \u2318 K" },
      { label: "Open overview", icon: House, select: () => openWorkFile("readme") },
      { label: "Open full r\u00e9sum\u00e9", icon: FileText, select: () => openWorkFile("resume-pdf") },
      { label: "Copy page link", icon: Link2, select: copyPageLink, divider: true },
      { label: "Close current tab", icon: X, disabled: !session.active, select: () => { if (session.active) session.close(session.active); } },
    ] },
    { label: "View", items: [
      { label: "Reading view", icon: BookOpen, select: () => changeView("reading") },
      { label: "File navigator", icon: PanelLeft, checked: navOpen, select: () => setNavigator(navOpen ? "closed" : "open") },
      ...(project ? [{ label: showSource ? "Read case study" : "View Markdown", icon: showSource ? FileText : CodeXml, select: () => narrow ? selectProjectPanel(showSource ? "rendered" : "source") : selectProjectView(project.slug, showSource ? "rendered" : "source") }] : []),
      ...(demo ? [{ label: previewLabel, icon: PanelRight, checked: previewOpen, select: togglePreview }] : []),
      { label: dark ? "Use light theme" : "Use dark theme", icon: dark ? Sun : Moon, select: toggleTheme, divider: true },
    ] },
    { label: "Find", items: [
      { label: "Find a file…", icon: Search, select: () => quickOpen.current?.click(), shortcut: "Ctrl / \u2318 K" },
      { label: "Filter files", icon: FolderOpen, select: () => { setNavigator("open"); requestAnimationFrame(() => fileFilter.current?.focus()); } },
      ...(showSource ? [{ label: "Go to line…", icon: Hash, divider: true, select: () => { lineDialog.current?.showModal(); lineField.current?.select(); } }] : []),
    ] },
    { label: "Navigate", items: [
      { label: "Selected work", icon: Layers, select: () => openWorkFile("projects") },
      { label: "About me", icon: UserRound, select: () => openWorkFile("readme", "about-me") },
      { label: "Achievements", icon: Award, select: () => openWorkFile("readme", "work-achievements") },
      { label: "Activity", icon: Activity, select: () => openWorkFile("activity") },
      { label: "Contact", icon: Mail, select: () => openWorkFile("contact") },
      ...(project ? [{ label: "Project overview", icon: BookOpen, divider: true, select: () => jumpToSection("overview") },
        ...(project.faq.length ? [{ label: "Project questions", icon: Hash, select: () => jumpToSection("questions") }] : [])] : []),
    ] },
    { label: "Window", items: [
      { label: "Next tab", icon: ArrowRight, disabled: session.open.length < 2, select: () => moveTab(1) },
      { label: "Previous tab", icon: ArrowLeft, disabled: session.open.length < 2, select: () => moveTab(-1) },
      { label: "Close other tabs", icon: X, divider: true, disabled: !session.active || session.open.length < 2, select: session.closeOthers },
      { label: "Reopen closed tab", icon: RotateCcw, disabled: !session.recentlyClosed, select: () => { if (session.recentlyClosed) openWorkFile(session.recentlyClosed); } },
    ] },
  ];
  const openTabsMenu = { label: "Open tabs", items: session.open.flatMap(key => {
    const tab = session.catalog.get(key);
    return tab ? [{ label: tab.filename, icon: FileText, checked: key === session.active, select: () => openWorkFile(key) }] : [];
  }) };
  const projectPanels = [
    { key: "rendered", label: "Case study", Icon: BookOpen },
    { key: "source", label: "Markdown", Icon: CodeXml },
    ...(demo ? [{ key: "demo", label: previewLabel === "Live preview" ? "Live demo" : "Preview", Icon: PanelRight }] as const : []),
  ] as const;
  const selectedPanel = previewOpen ? "demo" : showSource ? "source" : "rendered";

  return <WorkContext.Provider value={context}><div className={s.desk} data-theme={dark ? "dark" : "light"} onClickCapture={onAction}
    onKeyDown={event => {
      if (event.key !== "Escape" || event.defaultPrevented || !narrow || !navOpen || (event.target instanceof Element && event.target.closest("dialog"))) return;
      event.preventDefault();
      closeNavigator();
    }}>
    <div className={s.window} data-nav={navigator} data-view={view} data-project={projectPage} data-case-study={Boolean(project)}>
      {reading ? <header className={s.titlebar}>
        <div className={s.windowTitle}><CodeXml size={17} aria-hidden="true" /><Link href={homeHref} aria-label={homeLabel}>devyflow<span>.</span></Link><i>/</i>Work</div>
        <div className={s.windowActions}>
          {project && <ProjectShareDialog key={project.slug} card={projectCardData(project, content.profile.name)} />}
          <button type="button" className={s.icon} aria-label="Copy Reading view link" title="Copy Reading view link" onClick={copyPageLink}><Link2 size={17} aria-hidden="true" /></button>
          <button className={s.icon} data-experience-setting type="button" aria-label={dark ? "Use light theme" : "Use dark theme"} title="Switch appearance" onClick={toggleTheme}>{dark ? <Sun size={17} /> : <Moon size={17} />}</button>
        </div>
      </header> : <header className={s.macBar}>
        <Link className={s.macBrand} href={homeHref} aria-label={homeLabel}>
          <svg className={s.macMark} viewBox="0 0 28 24" width="28" height="24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3.2 19V5h3.5a7 7 0 0 1 7 7v.2" stroke="currentColor" />
            <path d="M3.2 19h3.5a7 7 0 0 0 7-6.8H24m-5.5 6.8V5h7" stroke="var(--brand-accent)" />
          </svg>
          <span className={s.macName}>Devyanshu A.</span>
        </Link>
        <WorkMenus menus={menus} compact={projectPage ? [openTabsMenu, ...menus] : undefined} />
        <div className={s.macStatus}>
          <WorkNetworkStatus />
          <WorkCommandPalette triggerRef={quickOpen} files={files} onSelect={command => openWorkFile(command.file.key, command.section)} />
          <button className={`${s.icon} ${s.macIcon}`} data-experience-setting type="button" aria-label={dark ? "Use light theme" : "Use dark theme"} title="Switch appearance" onClick={toggleTheme}>{dark ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}</button>
          <WorkMenuClock />
          {projectPage && <div className={s.compactProjectActions}>
            <button id="work-project-files" type="button" className={s.icon} aria-expanded={navOpen} aria-controls="work-navigator" aria-label="Toggle file navigator" title="Files" onClick={() => setNavigator(navOpen ? "closed" : "open")}><FolderOpen size={19} aria-hidden="true" /></button>
            <button ref={compactReading} type="button" className={s.modeButton} onClick={() => changeView("reading")}><BookOpen size={15} aria-hidden="true" />Reading view</button>
          </div>}
        </div>
      </header>}
      <div className={reading ? s.modeBar : `${s.titlebar} ${s.ideTitlebar}`}>
        {reading ? <nav className={s.readingNav} aria-label="Work pages">
          {([ ["readme", "Overview"], ["projects", "Projects"], ["resume", "R\u00e9sum\u00e9"], ["activity", "Activity"], ["contact", "Contact"] ] as const).map(([key, label]) => {
            const current = session.active === key || (key === "projects" && (file?.kind === "project" || file?.kind === "tool")) || (key === "resume" && session.active === "resume-pdf");
            return <Link key={key} href={workHref(key)} aria-current={current ? (session.active === key ? "page" : "location") : undefined}>{label}</Link>;
          })}
        </nav> : <>
          <div className={s.windowTools}><span className={s.lights} aria-hidden="true"><b /><b /><b /></span>
            <button id="work-navigator-toggle" type="button" className={s.icon} aria-expanded={navOpen} aria-controls="work-navigator" aria-label="Toggle file navigator" title="Toggle file navigator" onClick={() => setNavigator(navOpen ? "closed" : "open")}><PanelLeft size={16} aria-hidden="true" /></button>
          </div>
          <div className={s.windowTitle}><Folder size={15} aria-hidden="true" /><strong>DevyFlow</strong><i>/</i><span className={s.workspaceName}>Work</span></div>
        </>}
        <div ref={viewSwitch} className={s.modeSwitch} role="group" aria-label="Portfolio view">
          <button type="button" className={s.modeButton} aria-pressed={!reading} onClick={() => changeView("ide")}><CodeXml size={15} aria-hidden="true" />IDE</button>
          <button type="button" className={s.modeButton} aria-pressed={reading} onClick={() => changeView("reading")}><BookOpen size={15} aria-hidden="true" />Reading view</button>
        </div>
      </div>
      <div className={s.body}>
        {!reading && <nav className={s.sidebar} id="work-navigator" aria-label="File navigator">
          <div className={s.navigatorBar}><FolderOpen size={16} aria-hidden="true" />Navigator</div>
          <div className={s.navigatorTree}>
            <Link className={s.treeRoot} href="/engineering"><CodeXml size={16} aria-hidden="true" />DevyFlow</Link>
            {group("Portfolio", visibleFiles.filter(f => f.kind === "profile"))}
            {group("Engineering", visibleFiles.filter(f => f.kind === "index" || (f.kind === "project" && f.group !== "tools")))}
            {group("Tools", visibleFiles.filter(f => f.kind === "tool" || f.group === "tools"))}
            {needle && !visibleFiles.length && <p className={s.navigatorEmpty}>No matching files</p>}
            <div className={s.elsewhere}><Link href="/photography"><Camera size={16} aria-hidden="true" />Photography</Link></div>
          </div>
          <div className={s.navigatorFilter}><Search size={14} aria-hidden="true" /><input ref={fileFilter} aria-label="Filter files" placeholder="Filter files" value={query} onChange={e => { setQuery(e.target.value); if (e.target.value.trim()) setClosedFolders([]); }} />
            {query && <button type="button" className={s.icon} title="Clear filter" aria-label="Clear file filter" onClick={() => setQuery("")}><X size={14} /></button>}
          </div>
        </nav>}
        <div className={s.editor}>
          {!reading && <WorkTabBar session={session} />}
          {!reading && <div className={s.jumpBar}>
            <nav className={s.breadcrumb} aria-label="File path">
              <Link href="/engineering" title="Work overview"><CodeXml size={15} aria-hidden="true" /><span>DevyFlow</span></Link>
              {file && <><ChevronRight size={13} aria-hidden="true" /><span className={s.crumbFolder}><Folder size={14} aria-hidden="true" />{folder}</span>
                <ChevronRight size={13} aria-hidden="true" /><span className={s.crumbFile} title={file.filename}><FileIcon file={file} /><span>{file.filename}</span></span></>}
            </nav>
            <div className={s.editorTools}>
              {demo && <button type="button" className={`${s.icon} ${s.previewToggle}`} aria-label={`${previewOpen ? "Hide" : "Show"} ${previewLabel.toLowerCase()}`} title={`${previewOpen ? "Hide" : "Show"} ${previewLabel.toLowerCase()}`} aria-pressed={previewOpen} onClick={togglePreview}><PanelRight size={17} aria-hidden="true" /><span>{previewOpen ? "Editor" : "Preview"}</span></button>}
              {project && !reading && <button type="button" className={s.documentSwitch} onClick={() => selectProjectView(project.slug, showSource ? "rendered" : "source")}>
                {showSource ? <FileText size={16} aria-hidden="true" /> : <CodeXml size={16} aria-hidden="true" />}<span>{showSource ? "Read case study" : "View Markdown"}</span>
              </button>}
              {project && <ProjectShareDialog key={project.slug} card={projectCardData(project, content.profile.name)} />}
            </div>
          </div>}
          {project && !reading && <div className={s.compactProjectBar}>
            <div className={s.projectPanels} role="group" aria-label="Project view" aria-controls="work-project-content">
              {projectPanels.map(({ key, label, Icon }) => <button key={key} type="button" disabled={!narrow} aria-pressed={selectedPanel === key}
                onClick={() => selectProjectPanel(key)}><Icon size={16} aria-hidden="true" />{label}</button>)}
            </div>
            <ProjectShareDialog key={project.slug} card={projectCardData(project, content.profile.name)} />
          </div>}
          <div className={s.editorContent} id="work-project-content" data-panel={previewOpen ? compactPreview || previewExpanded ? "preview" : "split" : "document"}>
            <main className={s.filePane} ref={filePane} tabIndex={0} aria-label="Work document">
              {showSource && project && file ? <WorkMarkdown source={markdown} filename={file.filename} pane={filePane} /> : children}
            </main>
            {previewOpen && demo && project && <WorkLivePreview key={project.slug} name={project.name} demo={demo} sample={liveSample} screenshots={screenshots} compact={compactPreview} expanded={previewExpanded}
              onExpand={() => setExpandedPreview(previewExpanded ? "" : project.slug)} />}
          </div>
        </div>
      </div>
      <footer className={s.status}><span className={s.statusPath}>{reading ? file?.label ?? "Work" : file?.filename ?? "No open files"}</span>
        <span className={s.statusNotice} role="status">{notice}</span>
        <VisitorCount className={s.visitorStatus} />
        <div className={s.soundTools} data-experience-setting role="group" aria-label="Audio settings">
          <button type="button" aria-pressed={sound} title={sound ? "Mute shutter sounds" : "Enable shutter sounds"} aria-label={sound ? "Mute shutter sounds" : "Enable shutter sounds"} onClick={toggleSound}>{sound ? <Volume2 size={15} /> : <VolumeX size={15} />}</button>
          <button type="button" aria-pressed={music} title={music ? "Pause ambient music" : "Play ambient music"} aria-label={music ? "Pause ambient music" : "Play ambient music"} onClick={toggleMusic}><Music2 size={15} /></button>
        </div>
      </footer>
      {audioError && <p role="status" className={s.feedback}>{audioError}</p>}
    </div>
    <dialog ref={photoDialog} className={s.leaveDialog} aria-labelledby="work-leave-title" aria-describedby="work-leave-description"
      onClose={event => {
        if (event.currentTarget.returnValue === "photography") router.push(photoDestination.current);
      }}>
      <h2 id="work-leave-title">Switch to Photography?</h2>
      <p id="work-leave-description">You&apos;ll leave Work and open Photography. Your Work tabs will still be there when you return.</p>
      <form method="dialog">
        <button value="stay" autoFocus>Stay in Work</button>
        <button value="photography">Open Photography</button>
      </form>
    </dialog>
    <dialog ref={lineDialog} className={s.leaveDialog} aria-labelledby="work-line-title">
      <h2 id="work-line-title">Go to line</h2>
      <form className={s.lineForm} onSubmit={event => {
        event.preventDefault();
        const line = lineField.current?.valueAsNumber;
        if (!line) return;
        lineDialog.current?.close();
        jumpToLine(line);
      }}>
        <label>Line number<input ref={lineField} type="number" min={1} max={markdown.split("\n").length} defaultValue={1} required /></label>
        <button type="button" onClick={() => lineDialog.current?.close()}>Cancel</button><button type="submit">Go</button>
      </form>
    </dialog>
  </div></WorkContext.Provider>;
}
