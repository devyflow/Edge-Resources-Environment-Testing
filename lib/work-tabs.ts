export type WorkKey = "readme" | "projects" | "resume" | "resume-pdf" | "contact" | "activity" | `project:${string}` | `tool:${string}`;
export type WorkFile = { key: WorkKey; label: string; filename: string; kind: "profile" | "project" | "index" | "tool"; group?: "tools" };

export const workTabsStorageKey = "devyflow-work-open-files-v1";
const starterWorkTabs: WorkKey[] = ["readme", "contact"];
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function workHref(key: WorkKey | null) {
  if (key === "readme") return "/engineering";
  if (key?.startsWith("project:")) return `/engineering/${key.slice(8)}`;
  return `/engineering/files/${key?.replace("tool:", "tool-") ?? "empty"}`;
}

export function workKeyFromPath(pathname: string): WorkKey | null {
  const path = pathname.replace(/\/$/, "");
  if (path === "/engineering") return "readme";
  const [, area, folder, file, ...extra] = path.split("/");
  if (area !== "engineering" || !folder || extra.length) return null;
  if (!file) return slug.test(folder) ? `project:${folder}` : null;
  if (folder !== "files") return null;
  if (file === "projects" || file === "resume" || file === "resume-pdf" || file === "contact" || file === "activity") return file;
  return file.startsWith("tool-") && slug.test(file.slice(5)) ? `tool:${file.slice(5)}` : null;
}

export function openFile(open: WorkKey[], key: WorkKey) {
  return open.includes(key) ? open : [...open, key];
}

export function closeFile(open: WorkKey[], key: WorkKey, active: WorkKey | null) {
  const index = open.indexOf(key);
  if (index < 0) return { open, active };
  const remaining = open.filter(item => item !== key);
  return { open: remaining, active: active === key ? remaining[index] ?? remaining[index - 1] ?? null : active };
}

export function restoreOpenFiles(raw: string | null, allowed: ReadonlySet<WorkKey>, active: WorkKey | null): WorkKey[] {
  let open = starterWorkTabs.filter(key => allowed.has(key));
  try {
    const keys: unknown = raw ? JSON.parse(raw) : null;
    if (Array.isArray(keys)) open = [...new Set(keys.map(key => key === "tool:piksy" && allowed.has("project:piksy") ? "project:piksy" : key).filter((key): key is WorkKey => allowed.has(key)))];
  } catch { /* A bad or obsolete browser snapshot must not hide a deep link. */ }
  return active && allowed.has(active) ? openFile(open, active) : open;
}
