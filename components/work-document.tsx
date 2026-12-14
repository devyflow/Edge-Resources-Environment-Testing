"use client";

import dynamic from "next/dynamic";
import { Activity, Aperture, Award, Briefcase, Camera, CircleCheck, CodeXml, Download, ExternalLink, FileCode2, FileText, FolderOpen, Github, GraduationCap, Image as ImageIcon, Layers, Mail, Monitor, PanelsRightBottom, Star, UserRound, Wrench } from "lucide-react";
import { engineerProfile } from "@/lib/engineer-profile";
import type { EngineerProject } from "@/lib/engineer-project-store";
import { piksyScreenshots } from "@/lib/engineering-content";
import { desktopDownloads, desktopToolScreenshots, phonePreviews, projectScreenshots } from "@/lib/work-media";
import { workHref, type WorkKey } from "@/lib/work-tabs";
import { projectMarks } from "@/lib/work-project-marks";
import { useWorkContent, useWorkCoverSizes } from "./engineering-workspace";
import Link from "./work-link";
import ResponsivePhoto from "./responsive-photo";
import { WorkAchievements, WorkContactCard, WorkTechnologyStack } from "./work-profile-details";
import s from "./engineering-workspace.module.css";

const EngineerProjectPage = dynamic(() => import("./engineer-project-page"));
const WorkScreenshots = dynamic(() => import("./work-screenshots"));
const WorkActivityDocument = dynamic(() => import("./work-activity-document"));

const ResumePdf = dynamic(() => import("./work-resume-pdf"), {
  ssr: false,
  loading: () => <p className={s.pdfMessage} role="status">Loading PDF&hellip;</p>,
});

const toolIcons = new Map([["piksy", ImageIcon], ["quiet-desktop", Monitor], ["sidecar", PanelsRightBottom]]);
const overviewSections = [
  { id: "about-me", label: "About me", Icon: UserRound },
  { id: "work-selected", label: "Selected work", Icon: Layers },
  { id: "work-toolkit", label: "Languages & tools", Icon: CodeXml },
  { id: "work-achievements", label: "Achievements", Icon: Award },
];

function ProjectRow({ project, summary = project.summary }: { project: EngineerProject; summary?: string }) {
  const mark = projectMarks.get(project.slug);
  return <article className={s.projectRow}>
    {mark ? <img className={s.projectMark} src={mark} width={28} height={28} alt="" /> : <FileCode2 size={23} aria-hidden="true" />}<div>
      <h3><Link href={workHref(`project:${project.slug}`)}>{project.name}</Link></h3><p>{summary}</p>
      <div className={s.projectLinks}>
        {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.name} live demo`}><ExternalLink size={13} aria-hidden="true" />Live demo</a>}
        {project.sourceUrl && <a href={project.sourceUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.name} source code`}><Github size={13} aria-hidden="true" />Source</a>}
      </div>
    </div>
    {project.stack.length > 0 && <span className={s.rowMeta}>{project.stack.slice(0, 2).join(" / ")}</span>}
  </article>;
}

export default function WorkDocument({ file }: { file: WorkKey | null }) {
  const { profile, homepage, experience, activity, cover, projects, tools } = useWorkContent();
  const coverSizes = useWorkCoverSizes();
  const selected = projects.filter(p => p.selected && p.slug !== "piksy");
  if (!file) return <div className={s.empty}><FolderOpen size={29} /><h1>No open files</h1><Link className={s.textLink} href="/engineering">Open overview</Link></div>;
  if (file === "readme") {
    const intro = homepage.intro === "Software engineer building backend APIs, data systems, and useful tools." ? "I build backend systems. The photos are proof I go outside." : homepage.intro;
    const background = [homepage.origin, homepage.location, engineerProfile.summary].filter(Boolean).join(" ");
    const currentRole = [experience.role, experience.company].filter(Boolean).join(" at ");
    const currentWork = experience.details.map(detail => detail.trim()).filter(Boolean);
    const { education } = engineerProfile;
    return <>
      <header className={s.cover}>
        {cover && <ResponsivePhoto src={cover.src} alt={cover.alt} width={cover.width} height={cover.height} sizes={coverSizes} priority />}
        <div className={s.coverCopy}>
          <div className={s.coverLine}>
            <span className={s.coverByline}>{profile.roleLine || "Software engineer"} / {homepage.location.replace(/^based in\s+/i, "").replace(/\.$/, "")}</span>
          </div>
          <div className={s.coverIdentity}>
            {homepage.workPortrait && <>
              <ResponsivePhoto className={s.coverPortrait} src={homepage.workPortrait} alt="" width={72} height={72} sizes="(max-width: 420px) 54px, 72px" loading="eager" />
              <span className={s.portraitThought}>Developing or delulu?</span>
            </>}
            <h1>{profile.name}<span>.</span></h1>
          </div>
          <p>{intro}</p>
          <div className={s.heroActions}><Link href={workHref("resume")}><FileText size={15} />R&eacute;sum&eacute;</Link><Link href={workHref("contact")}><Mail size={15} />Get in touch</Link><Link href="/photography"><Camera size={15} aria-hidden="true" />Photography</Link></div>
        </div>
        {cover && <Link className={s.coverCredit} title="View Electric Blue" aria-label="View Electric Blue in Photography" href={`/photography/${cover.slug}`}><Aperture size={14} />{cover.code || "Electric Blue"}</Link>}
      </header>
      <nav className={s.overviewIndex} aria-label="Overview sections">
        {overviewSections.map(({ id, label, Icon }) => <a key={id} href={`#${id}`}><Icon size={15} aria-hidden="true" />{label}</a>)}
        <Link href={workHref("activity")}><Activity size={15} aria-hidden="true" />Activity</Link>
      </nav>
      <section className={`${s.overview} ${s.biography}`} aria-labelledby="about-me">
        <h2 id="about-me">About me</h2>
        <div className={s.bioColumns}>
          <div className={s.bioCopy}>
            <p>{background}</p>
            <p>On a photo walk, I tend to look up. The lights people hang over a street often find their way into my <Link className={s.textLink} href="/photography">photography archive</Link>.</p>
            {homepage.offClockTitle.trim() && <p className={s.shelfNote}>
              {homepage.offClockTitle.trim().toLowerCase() === "suits" && <ResponsivePhoto className={s.shelfPoster} src="/suits-s1-poster.webp" alt="" width={206} height={305} sizes="42px" />}
              <span>{homepage.offClockDetail.trim() || "Off the clock"}</span> <strong>{homepage.offClockTitle}</strong>
            </p>}
          </div>
          <dl className={s.bioDetails}>
            {currentRole && <div><dt><Briefcase size={15} aria-hidden="true" />Current work</dt><dd>
              <Link href={workHref("resume")}>{currentRole}</Link>
              {experience.period && <small>{experience.period}</small>}
              {currentWork.length > 0 && <ul className={s.workDetails}>
                {currentWork.map((detail, index) => <li key={index}>{detail}</li>)}
              </ul>}
            </dd></div>}
            <div><dt><GraduationCap size={15} aria-hidden="true" />Education</dt><dd>{education.degree}, {education.institution}<small>Expected {education.expectedGraduation} &middot; CGPA {education.cgpa}</small></dd></div>
            {homepage.availability.trim() && <div><dt><CircleCheck size={15} aria-hidden="true" />Availability</dt><dd>{homepage.availability}</dd></div>}
          </dl>
        </div>
      </section>
      <section className={s.overview} aria-labelledby="work-selected"><div className={s.headingRow}><h2 id="work-selected">Selected work</h2><Link className={s.metaLink} href={workHref("projects")}>Project index</Link></div>
        {selected.map(p => <ProjectRow key={p.slug} project={p} />)}
        {!selected.length && <p className={s.lead}>No projects are featured right now.</p>}
      </section>
      <WorkTechnologyStack />
      <WorkAchievements />
    </>;
  }
  if (file === "projects") return <article className={s.document}><p className={s.kicker}>Engineering / Index</p><h1>Selected work</h1>
    <div className={s.documentRows}>{projects.filter(p => p.slug !== "piksy").map(p => <ProjectRow key={p.slug} project={p} />)}{!projects.some(p => p.slug !== "piksy") && <p>No published projects yet.</p>}</div>
    {tools.length > 0 && <section className={s.section}><h2>Small utilities</h2>{tools.map(t => {
      const Icon = toolIcons.get(t.id) ?? Wrench;
      const mark = t.id === "piksy" ? projectMarks.get(t.id) : null;
      return <Link key={t.id} className={s.projectRow} href={workHref(t.id === "piksy" && projects.some(p => p.slug === "piksy") ? "project:piksy" : `tool:${t.id}`)}>{mark ? <img className={s.projectMark} src={mark} width={28} height={28} alt="" /> : <Icon size={21} aria-hidden="true" />}<div><h3>{t.title} {t.featured && <Star size={14} aria-label={t.featuredLabel || "Featured tool"} />}</h3><p>{t.summary}</p></div></Link>;
    })}</section>}
  </article>;
  if (file === "resume") return <article className={s.document}><p className={s.kicker}>R&eacute;sum&eacute; / Engineering</p><h1>{profile.name}</h1><p className={s.lead}>{homepage.origin} {homepage.location}</p>
    <p><strong>{engineerProfile.resumeHeadline}</strong> {engineerProfile.resumeSummary}</p>
    {homepage.availability.trim() && <p className={s.mono}>{homepage.availability}</p>}
    <div className={s.docActions}><Link href={workHref("resume-pdf")}><FileText size={16} />Full r&eacute;sum&eacute; (PDF)</Link><Link href={workHref("contact")}><Mail size={16} />Contact</Link></div>
    <section className={s.section}><h2>Education</h2><h3>{engineerProfile.education.institution}</h3><p>{engineerProfile.education.degree}</p><p className={s.mono}>Expected {engineerProfile.education.expectedGraduation} &middot; CGPA {engineerProfile.education.cgpa}</p></section>
    <section className={s.section}><h2>Experience</h2><h3>{experience.role}</h3><p className={s.mono}>{experience.company} / {experience.period}</p><ul>{experience.details.map(d => <li key={d}>{d}</li>)}</ul></section>
    <section className={s.section}><h2>Technical skills</h2><dl className={s.facts}>{engineerProfile.resumeSkills.map(skill => <div key={skill.title}><dt>{skill.title}</dt><dd>{skill.text}</dd></div>)}</dl></section>
    <WorkAchievements inResume />
    <section className={s.section}><h2>Case studies</h2>{engineerProfile.resumeProjects.map(({ slug, summary }) => {
      const project = selected.find(item => item.slug === slug);
      return project && <ProjectRow key={slug} project={project} summary={summary} />;
    })}</section>
  </article>;
  if (file === "resume-pdf") return <article className={s.pdfViewer}>
    <header className={s.pdfToolbar}>
      <h1>Full r&eacute;sum&eacute;</h1>
      <a href={engineerProfile.resumeUrl} download><Download size={16} aria-hidden="true" />Download PDF</a>
    </header>
    <ResumePdf />
  </article>;
  if (file === "contact") return <WorkContactCard profile={profile} homepage={homepage} cover={cover} />;
  if (file === "activity") return <WorkActivityDocument profile={profile} activity={activity} />;
  const project = projects.find(p => file === `project:${p.slug}`);
  if (project) {
    const piksy = project.slug === "piksy" ? tools.find(tool => tool.id === "piksy") : null;
    const cases = projects.filter(p => p.slug !== "piksy");
    return <EngineerProjectPage project={project} next={!piksy && cases.length > 1 ? cases[(cases.indexOf(project) + 1) % cases.length] : undefined}
      buildNote={piksy?.whyBuilt} screenshots={piksy ? piksyScreenshots.slice(0, 1) : projectScreenshots.get(project.slug)}
      mobileScreenshot={piksy ? piksyScreenshots[1] : phonePreviews.get(`project:${project.slug}`)} />;
  }
  const tool = tools.find(t => file === `tool:${t.id}`);
  const hasProjectNotes = tool?.projectSlug && projects.some(p => p.slug === tool.projectSlug);
  const download = tool ? desktopDownloads.get(tool.id) : undefined;
  const shots = tool?.id === "piksy" ? piksyScreenshots.slice(0, 1) : tool ? desktopToolScreenshots.get(tool.id) : undefined;
  if (tool) return <article className={`${s.document} ${s.projectDocument}`}><p className={s.kicker}>Engineering / Utility</p><h1>{tool.title}</h1><p className={s.lead}>{tool.summary}</p>
    {(download || tool.url || hasProjectNotes) && <div className={s.docActions}>
      {download && <a className={s.downloadAction} href={download.url}><Download size={16} aria-hidden="true" />{download.label}</a>}
      {tool.url && <a href={tool.url} target="_blank" rel="noreferrer">{tool.actionLabel} <ExternalLink size={15} aria-hidden="true" /></a>}
      {hasProjectNotes && <Link href={workHref(`project:${tool.projectSlug}`)}><FileText size={15} aria-hidden="true" />Project notes</Link>}
    </div>}
    {download && <p className={s.downloadNote}>{download.note}</p>}
    {tool.whyBuilt?.trim() && <section className={s.section}><h2>Why I built it</h2><p>{tool.whyBuilt}</p></section>}
    {shots && <WorkScreenshots key={tool.id} shots={shots} id={tool.id === "piksy" ? "piksy-screenshots" : "screenshots"} mobile={tool.id === "piksy" ? piksyScreenshots[1] : undefined} />}
  </article>;
  return <div className={s.empty}><h1>File unavailable</h1><Link className={s.textLink} href="/engineering">Back to Work</Link></div>;
}
