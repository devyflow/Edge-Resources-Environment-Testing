export type WorkView = "ide" | "reading";

export const workViewStorageKey = "devyflow-work-view-v1";

export function chooseWorkView(urlView: string | null, savedView: string | null): WorkView {
  if (urlView === "ide" || urlView === "reading") return urlView;
  return savedView === "reading" ? "reading" : "ide";
}

export function workPageLink(current: URL, view: WorkView) {
  const url = new URL(current);
  url.searchParams.delete("terminal");
  if (view === "reading") url.searchParams.set("view", "reading");
  else url.searchParams.delete("view");
  return url.href;
}
