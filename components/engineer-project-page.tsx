"use client";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import ChitChatOverview from "@/components/crave-architecture";
import StoreArchitecture from "@/components/store-architecture";
import ProjectQuestions from "@/components/project-questions";
import WorkScreenshots from "./work-screenshots";
import Link from "./work-link";
import type { ComponentProps } from "react";
import s from "./engineering-workspace.module.css";
import type { EngineerProject } from "@/lib/engineer-project-store";

export default function EngineerProjectPage({ project, next, buildNote, screenshots, mobileScreenshot }: { project: EngineerProject; next?: EngineerProject; buildNote?: string; screenshots?: ComponentProps<typeof WorkScreenshots>["shots"]; mobileScreenshot?: ComponentProps<typeof WorkScreenshots>["mobile"] }) {
  const { slug } = project;
  const hasHistoricalCraveFlow = slug === "chit-chat-with-food" && !project.workflow.length;
  const marginNote = slug === "chit-chat-with-food" && project.decision.title === "Save the order, then broadcast it."
    ? "I save the order before telling the kitchen. It seems only polite."
    : slug === "store-intelligence" && project.decision.title === "Deduplicate at the storage boundary."
      ? "One customer. Two retries. Still one customer." : null;
  return <article className={`${s.document} ${s.projectDocument}`}>
    <Link href="/engineering/files/projects" className={s.back}><ArrowLeft size={15} />Selected work</Link>
    <header><p className={s.kicker}>Engineering / Case study</p><h1>{project.name}</h1><p className={s.lead}>{project.summary}</p></header>
    <dl className={s.facts}>{project.role.trim() && <div><dt>My role</dt><dd>{project.role}</dd></div>}
      {project.period && <div><dt>Period</dt><dd>{project.period}</dd></div>}
      {project.stack.length > 0 && <div><dt>Stack</dt><dd>{project.stack.join(" / ")}</dd></div>}</dl>
    {(project.liveUrl || project.sourceUrl) && <div className={`${s.docActions} ${s.projectLinksPrimary}`}>{project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">View project <ArrowUpRight size={15} /></a>}{project.sourceUrl && <a href={project.sourceUrl} target="_blank" rel="noreferrer"><Github size={16} />Source code</a>}</div>}
    <nav className={s.anchors} aria-label="Project sections"><a href="#overview">Overview</a>{screenshots && <a href="#screenshots">Screenshots</a>}{project.contributions.length > 0 && <a href="#contribution">My contribution</a>}<a href="#architecture">{project.architecture ? "Architecture" : "Workflow"}</a>{project.faq.length > 0 && <a href="#questions">FAQ</a>}</nav>
    {project.decision.title && <section className={s.section} aria-labelledby="decision-heading"><p className={s.kicker}>Implementation decision</p><h2 id="decision-heading">{project.decision.title}</h2><p>{project.decision.detail}</p>{project.decision.tradeoff && <p><strong>Trade-off. </strong>{project.decision.tradeoff}</p>}{project.decision.url && <a className={s.textLink} href={project.decision.url} target="_blank" rel="noreferrer">{project.decision.label}</a>}</section>}
    {marginNote && <p className={s.marginNote}><span aria-hidden="true">// </span>{marginNote}</p>}
    <section id="overview" className={s.section}><h2>{project.overviewTitle}</h2><p>{project.overview}</p><p>{project.technicalFocus}</p></section>
    {buildNote && <section className={s.section}><h2>Why I built it</h2><p>{buildNote}</p></section>}
    {screenshots && <WorkScreenshots key={slug} shots={screenshots} mobile={mobileScreenshot} preferPhone={Boolean(mobileScreenshot)} />}
    {project.contributions.length > 0 && <section id="contribution" className={s.section}><h2>My contribution</h2><ul>{project.contributions.map(item => <li key={item}>{item}</li>)}</ul></section>}
    <section id="architecture" className={s.section}><h2>{project.architecture ? "Architecture" : "Workflow"}</h2>{hasHistoricalCraveFlow ? <ChitChatOverview /> : slug === "store-intelligence" ? <StoreArchitecture /> : <ol>{project.workflow.map(step => <li key={step}>{step}</li>)}</ol>}{project.architecture && <p>{project.architecture}</p>}</section>
    {project.faq.length > 0 && <ProjectQuestions name={project.name} questions={project.faq} sourceUrl={project.sourceUrl} liveUrl={project.liveUrl} />}
    <footer className={s.caseFooter}><Link href="/engineering/files/projects"><ArrowLeft size={15} />Project index</Link>{next && <Link href={`/engineering/${next.slug}`}>{next.name}<ArrowRight size={15} /></Link>}</footer>
  </article>;
}
