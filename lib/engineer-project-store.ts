import { engineerProjects } from "./engineer-preview-data";

export type EngineerProject = (typeof engineerProjects)[number] & {
  visible: boolean;
  selected: boolean;
  cover: "store" | "food" | "generic";
};

const caseStudyRanks = new Map([
  "paridhi", "chit-chat-with-food", "raktsetu", "glucotwin", "store-intelligence", "cognipath", "nyc-mobility-atlas",
].map((slug, rank) => [slug, rank]));

function compareCaseStudyOrder(a: { slug: string }, b: { slug: string }) {
  return (caseStudyRanks.get(a.slug) ?? caseStudyRanks.size) - (caseStudyRanks.get(b.slug) ?? caseStudyRanks.size);
}

export function initialEngineerProjects(): EngineerProject[] {
  return [...engineerProjects].sort(compareCaseStudyOrder).map(project => ({
    ...structuredClone(project), visible: true, selected: project.slug !== "piksy",
    cover: project.slug === "store-intelligence" ? "store" : project.slug === "chit-chat-with-food" ? "food" : "generic",
  }));
}

export const engineeringProjectsRevision = 9;

export function upgradeEngineerProjects(saved?: EngineerProject[], revision = 0): EngineerProject[] {
  if (!saved) return initialEngineerProjects();
  if (revision >= engineeringProjectsRevision) return saved;
  const defaults = initialEngineerProjects();
  let projects = saved;
  if (revision < 1) {
    const flagship = saved.find(project => project.slug === "glucotwin") ?? defaults.find(project => project.slug === "glucotwin");
    const withFlagship = flagship ? [flagship, ...saved.filter(project => project.slug !== flagship.slug)] : saved;
    projects = withFlagship.map(project => {
      const builtIn = defaults.find(item => item.slug === project.slug);
      if (!builtIn || !["chit-chat-with-food", "piksy"].includes(project.slug)) return project;
      const refreshOldOrderNotes = project.slug === "chit-chat-with-food" && project.decision.url.includes("/60d13b56b83450d438daf38ee260421342a21ae3/");
      return {
        ...project,
        liveUrl: project.liveUrl || builtIn.liveUrl,
        sourceUrl: project.sourceUrl || builtIn.sourceUrl,
        ...(refreshOldOrderNotes ? { decision: builtIn.decision, architecture: builtIn.architecture, workflow: builtIn.workflow,
          faq: project.faq.map(question => builtIn.faq.find(item => item.question === question.question && item.question === "What happens after a student places an order?") ?? question) } : {}),
      };
    });
  }
  const upgraded = revision < 2 ? projects.map(project => {
    const storeDemoUrl = defaults.find(item => item.slug === "store-intelligence")?.liveUrl;
    const url = project.liveUrl.trim().replace(/\/$/, "");
    return storeDemoUrl && project.slug === "store-intelligence" && (!url || url === "https://vercel-demo.vercel.app")
      ? { ...project, liveUrl: storeDemoUrl } : project;
  }) : [...projects];
  function addProject(slug: string, ...preferredPredecessors: string[]) {
    const project = defaults.find(item => item.slug === slug);
    if (!project || upgraded.some(item => item.slug === slug)) return;
    const index = preferredPredecessors.map(key => upgraded.findIndex(item => item.slug === key)).find(i => i !== -1) ?? -1;
    upgraded.splice(index + 1, 0, project);
  }
  if (revision < 2) addProject("raktsetu", "glucotwin");
  if (revision < 3) addProject("nyc-mobility-atlas", "raktsetu", "glucotwin");
  if (revision < 5) addProject("paridhi", "nyc-mobility-atlas", "raktsetu", "glucotwin");
  if (revision < 6) addProject("cognipath", upgraded.findLast(item => item.slug !== "piksy")?.slug ?? "");
  if (revision < 7) {
    // Fill the changed projects' slots without moving custom projects or tools.
    const ordered = upgraded.filter(item => caseStudyRanks.has(item.slug)).sort(compareCaseStudyOrder);
    let next = 0;
    for (let i = 0; i < upgraded.length; i++) {
      if (caseStudyRanks.has(upgraded[i].slug)) upgraded[i] = ordered[next++];
    }
  }

  if (revision < 9) {
    const dashboardUrl = defaults.find(project => project.slug === "glucotwin")?.liveUrl;
    const legacyUrls = ["https://glucotwin.vercel.app", "https://glucotwin-devyl.vercel.app"];
    const index = upgraded.findIndex(project =>
      project.slug === "glucotwin" && legacyUrls.includes(project.liveUrl.trim().replace(/\/$/, "")));
    if (dashboardUrl && index !== -1) upgraded[index] = { ...upgraded[index], liveUrl: dashboardUrl };
  }

  if (revision >= 4) return upgraded;
  const questionKey = (question: string) => question.trim().replace(/\s+/g, " ").toLowerCase();
  return upgraded.map(project => {
    const builtIn = defaults.find(item => item.slug === project.slug);
    if (!builtIn) return project;
    const faq = project.faq ?? [];
    const complete = faq.filter(item => item.question.trim() && item.answer.trim()).length;
    if (complete >= builtIn.faq.length) return project;
    const seen = new Set(faq.map(item => questionKey(item.question)));
    const additions = builtIn.faq.filter(item => !seen.has(questionKey(item.question))).slice(0, builtIn.faq.length - complete);
    return additions.length ? { ...project, faq: [...faq, ...additions] } : project;
  });
}

export function safeProjectUrl(value: string) {
  if (!value) return true;
  try { const url = new URL(value); return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password; }
  catch { return false; }
}

export function validateEngineerProjects(projects: EngineerProject[]) {
  const seen = new Set<string>();
  for (const project of projects) {
    if (!project.name.trim()) throw new Error("Each Engineer project needs a name.");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) || project.slug === "devyflow") throw new Error("Use a unique lowercase project slug with hyphens (devyflow is reserved).");
    if (seen.has(project.slug)) throw new Error(`Duplicate project slug: ${project.slug}`);
    seen.add(project.slug);
    if (![project.liveUrl, project.sourceUrl, project.decision.url].every(safeProjectUrl)) throw new Error(`Use complete http or https links for ${project.name}.`);
  }
}
