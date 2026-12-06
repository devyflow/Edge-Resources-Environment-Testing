import type { WorkFile } from "./work-tabs";

export type WorkCommand = {
  id: string;
  title: string;
  file: WorkFile;
  keywords: string;
  section?: "about-me" | "work-toolkit" | "work-achievements";
};

export function workCommands(files: WorkFile[]): WorkCommand[] {
  const byKey = new Map(files.map(file => [file.key, file]));
  const commands: WorkCommand[] = [];

  function add(key: WorkFile["key"], title?: string, keywords = "", section?: WorkCommand["section"]) {
    const file = byKey.get(key);
    if (file) commands.push({ id: section ?? key, title: title ?? `Open ${file.label}`, file, keywords, section });
  }

  add("resume-pdf", "Open full r\u00e9sum\u00e9", "resume cv pdf");
  for (const file of files.filter(file => file.kind === "project").slice(0, 2)) add(file.key, undefined, "projects case study");
  add("readme", "Jump to About me", "about bio whoami profile", "about-me");
  add("contact", "Open contact", "email github linkedin connect twitter @devyflow");
  add("activity", "Open activity", "github contributions commits social x twitter linkedin posts");
  add("projects", "Open project index", "projects selected engineering");
  add("readme", "Open overview", "readme home");
  add("resume", "Open r\u00e9sum\u00e9 summary", "resume cv experience education skills");
  add("readme", "Jump to Languages & tools", "stack toolkit technical skills", "work-toolkit");
  add("readme", "Jump to Achievements", "awards hackathons finalist", "work-achievements");

  const included = new Set(commands.map(command => command.file.key));
  for (const file of files) {
    if (!included.has(file.key)) add(file.key, undefined, file.kind === "project" ? "projects case study" : "tools utility");
  }
  return commands;
}

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function searchWorkCommands(commands: WorkCommand[], query: string) {
  const terms = normalize(query).replace(/^\s*>\s*/, "").trim().split(/\s+/).filter(Boolean);
  if (terms[0] === "open") terms.shift();
  return commands.filter(command => {
    const searchable = normalize([command.title, command.file.label, command.file.filename, command.keywords].join(" "));
    return terms.every(term => searchable.includes(term));
  });
}
