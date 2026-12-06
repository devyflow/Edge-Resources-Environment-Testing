import { initialEngineerProjects } from "./engineer-project-store";
import { normalizeEngineering } from "./engineering-content";
import { normalizePhotography } from "./photography-content";
import type { PortfolioData } from "./types";
import type { WorkFile } from "./work-tabs";

export function selectWorkContent(data: PortfolioData) {
  const engineering = normalizeEngineering(data.engineering);
  const photo = normalizePhotography(data.photography).posts.find(p => p.slug === "blue-canopy" && p.visible && p.image);
  const { name, roleLine, email, github, linkedin, youtube } = data.profile;
  return {
    profile: { name, roleLine: roleLine === "React, Python automation, AI workflows" ? "Software engineer" : roleLine, email, github, linkedin, youtube },
    homepage: engineering.homepage, experience: engineering.experience, activity: engineering.activity, defaultTheme: engineering.defaultTheme,
    projects: (data.engineerProjects ?? initialEngineerProjects()).filter(p => p.visible),
    tools: engineering.tools.filter(t => t.visible),
    cover: photo ? { slug: photo.slug, src: photo.image, alt: photo.alt, code: photo.displayCode, width: photo.width, height: photo.height } : null,
  };
}
export type WorkContent = ReturnType<typeof selectWorkContent>;

export function workFiles(content: WorkContent): WorkFile[] {
  const piksy = content.tools.find(tool => tool.id === "piksy");
  const piksyProject = content.projects.some(project => project.slug === "piksy");
  return [
    { key: "readme", label: "Overview", filename: "README.md", kind: "profile" },
    { key: "resume", label: "R\u00e9sum\u00e9", filename: "resume.md", kind: "profile" },
    { key: "resume-pdf", label: "Full r\u00e9sum\u00e9 (PDF)", filename: "resume.pdf", kind: "profile" },
    { key: "contact", label: "Contact", filename: "contact.md", kind: "profile" },
    { key: "activity", label: "Activity", filename: "activity.md", kind: "profile" },
    { key: "projects", label: "Selected work", filename: "projects.md", kind: "index" },
    ...content.projects.filter(p => p.slug !== "piksy" || piksy).map((p): WorkFile => ({ key: `project:${p.slug}`, label: p.slug === "piksy" ? piksy?.title ?? p.name : p.name, filename: `${p.slug}.md`, kind: "project", ...(p.slug === "piksy" ? { group: "tools" } : {}) })),
    ...content.tools.filter(t => t.id !== "piksy" || !piksyProject).map((t): WorkFile => ({ key: `tool:${t.id}`, label: t.title, filename: `${t.id}.tool`, kind: "tool" })),
  ];
}
