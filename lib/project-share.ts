import type { EngineerProject } from "./engineer-project-store";
import { projectScreenshots, type Screenshot } from "./work-media";

export type ProjectCardData = {
  slug: string;
  title: string;
  summary: string;
  author: string;
  stack: string[];
  shot?: Screenshot;
  links: { label: string; href: string }[];
};

export function projectSharePath(slug: string) {
  return "/share/project/" + encodeURIComponent(slug);
}

export function projectCardData(project: EngineerProject, author: string): ProjectCardData {
  const links = [
    { label: "Live demo", href: project.liveUrl },
    { label: "Source code", href: project.sourceUrl },
  ].filter(({ href }) => {
    try {
      const url = new URL(href);
      return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password;
    } catch { return false; }
  });
  return {
    slug: project.slug, title: project.name, summary: project.summary, author,
    stack: project.stack.filter(item => item.trim()).slice(0, 4),
    shot: projectScreenshots.get(project.slug)?.[0],
    links,
  };
}
