export const expectedGraduation = "April 2027";
export const engineeringAvailability = `Available full-time now. Degree completes ${expectedGraduation}.`;

export type ExperienceTheme = "light" | "dark";
export type SocialPost = { url: string; note: string; embedUrl?: string };
export type WorkActivitySettings = { githubAccount: string; xPosts: SocialPost[]; linkedinPosts: SocialPost[] };
export type SocialPlatform = "x" | "linkedin";
export const maxSocialPosts = 3;

export function githubAccount(value: unknown): string {
  if (typeof value !== "string") return "";
  const name = value.trim().replace(/^@/, "");
  return /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(name) && !name.includes("--") ? name : "";
}

function platformUrl(value: unknown, hosts: readonly string[]) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password || url.port || !hosts.includes(url.hostname)) return null;
    return url;
  } catch { return null; }
}

export function githubAccountFromProfile(profile: string) {
  const url = platformUrl(profile, ["github.com", "www.github.com"]);
  return url && /^\/[^/]+\/?$/.test(url.pathname) ? githubAccount(url.pathname.split("/")[1]) : "";
}

export function linkedinActivityUrl(profile: string) {
  const url = platformUrl(profile, ["linkedin.com", "www.linkedin.com", "in.linkedin.com"]);
  return url && /^\/in\/[\w%-]+\/?$/.test(url.pathname) ? `https://www.linkedin.com${url.pathname.replace(/\/$/, "")}/recent-activity/all/` : undefined;
}

export function linkedinPostEmbedUrl(value: unknown) {
  const url = platformUrl(value, ["linkedin.com", "www.linkedin.com"]);
  const match = url && /^\/embed\/feed\/update\/(urn:li:(?:activity|share|ugcPost):\d{1,25})\/?$/.exec(url.pathname);
  return match ? `https://www.linkedin.com/embed/feed/update/${match[1]}` : "";
}

export function socialPostUrl(value: unknown, platform: SocialPlatform) {
  const url = platformUrl(value, platform === "x" ? ["x.com", "www.x.com", "twitter.com", "www.twitter.com"] : ["linkedin.com", "www.linkedin.com"]);
  if (!url) return "";
  if (platform === "x") {
    const match = /^\/([a-z\d_]+)\/status\/(\d+)\/?$/i.exec(url.pathname);
    return match ? `https://x.com/${match[1].toLowerCase()}/status/${match[2]}` : "";
  }
  if (!/^\/(?:posts\/[\w%-]+|feed\/update\/urn:li:(?:activity|share|ugcPost):\d+)\/?$/.test(url.pathname)) return "";
  return `https://www.linkedin.com${url.pathname.replace(/\/$/, "")}/`;
}

function normalizeWorkActivity(value?: Partial<WorkActivitySettings>): WorkActivitySettings {
  function posts(rows: SocialPost[] | undefined, platform: SocialPlatform) {
    if (!Array.isArray(rows)) return [];
    const seen = new Set<string>();
    return rows.slice(0, maxSocialPosts).flatMap(row => {
      const embedUrl = platform === "linkedin" ? linkedinPostEmbedUrl(row?.url) || linkedinPostEmbedUrl(row?.embedUrl) : "";
      const url = embedUrl ? embedUrl.replace("/embed/", "/") + "/" : socialPostUrl(row?.url, platform);
      if (!url || seen.has(url)) return [];
      seen.add(url);
      return [{ url, note: typeof row.note === "string" ? row.note.trim().slice(0, 240) : "", ...(embedUrl ? { embedUrl } : {}) }];
    });
  }
  return { githubAccount: githubAccount(value?.githubAccount), xPosts: posts(value?.xPosts, "x"), linkedinPosts: posts(value?.linkedinPosts, "linkedin") };
}

export const piksyScreenshots = [
  {
    src: "/tools/piksy-composer.webp",
    alt: "Piksy's desktop composer with a typed note and its Colour pop image preview side by side",
    caption: "Desktop composer: the note, a live preview, and the share and download controls.",
    width: 1280,
    height: 910,
  },
  {
    src: "/tools/piksy-mobile-preview.webp",
    alt: "Piksy's mobile preview with a sample chai invitation in the green Secret note style",
    caption: "Mobile preview: the Secret note style before sending.",
    width: 660,
    height: 778,
  },
] as const;

export type EngineerTool = {
  id: string;
  title: string;
  summary: string;
  visible: boolean;
  featured: boolean;
  featuredLabel: string;
  image: string;
  actionLabel: string;
  url: string;
  projectSlug: string;
  whyBuilt?: string;
};

export type EngineeringHomepage = {
  intro: string;
  origin: string;
  location: string;
  availability: string;
  offClockTitle: string;
  offClockDetail: string;
  bannerPhotoSlug: string;
  workPortrait: string;
};

export type EngineeringExperience = {
  company: string;
  role: string;
  period: string;
  details: string[];
};

export const engineeringExperience: EngineeringExperience = {
  company: "Itransition Group",
  role: "Software Engineer Trainee",
  period: "Aug 2026 - Present",
  details: [
    "Build Java and Python APIs and SQL queries for machine energy use, waste, costs, and efficiency recommendations.",
    "Built the dashboard API that identifies which machines overheated during a selected time window.",
    "Built a seeded PostgreSQL 17 generator that produced 100,000 synthetic rows in 121 seconds and reproduced a 1,000-row test batch."
  ]
};

const previousExperienceDetails = [
  "Develop Java and Python API endpoints with SQL for a factory energy-analysis platform.",
  "Build APIs for consumption analysis, waste identification, energy-cost calculations, and efficiency recommendations."
];

export type EngineeringContent = {
  schemaVersion: 9;
  defaultTheme: ExperienceTheme;
  homepage: EngineeringHomepage;
  experience: EngineeringExperience;
  activity: WorkActivitySettings;
  tools: EngineerTool[];
};

const defaultWorkPortrait = "/devyanshu-work-portrait-boat.webp";

export function initialEngineeringContent(): EngineeringContent {
  return {
    schemaVersion: 9,
    defaultTheme: "dark",
    activity: normalizeWorkActivity(),
    homepage: {
      intro: "Software engineer building backend APIs, data systems, and useful tools.",
      origin: "From Varanasi.",
      location: "Based in Lucknow, India.",
      availability: engineeringAvailability,
      offClockTitle: "Suits",
      offClockDetail: "On my watch shelf.",
      bannerPhotoSlug: "golden-street",
      workPortrait: defaultWorkPortrait
    },
    experience: { ...engineeringExperience, details: [...engineeringExperience.details] },
    tools: [
      {
        id: "piksy",
        title: "Piksy",
        summary: "Turn text into an image to share on WhatsApp or elsewhere.",
        visible: true,
        featured: true,
        featuredLabel: "Featured tool",
        image: "/tools/piksy-feature.png",
        actionLabel: "Open Piksy",
        url: "https://piksy.xyz",
        projectSlug: "piksy",
        whyBuilt: "I wanted to send a short note using WhatsApp's View Once photo flow. Plain text didn't fit that flow, and making a screenshot every time felt like too much work for one line. Piksy turns the note into a styled image I can preview before sharing. WhatsApp handles View Once when I send it."
      },
      {
        id: "quiet-desktop",
        title: "Quiet Desktop",
        summary: "A searchable Windows desktop organizer that keeps your files where they are.",
        visible: true,
        featured: false,
        featuredLabel: "Featured tool",
        image: "",
        actionLabel: "View source on GitHub",
        url: "https://github.com/devyflow/quiet-desktop",
        projectSlug: "",
        whyBuilt: "I wanted a clean desktop without giving up quick access to the files and shortcuts I'd left there. Hiding the icons fixed the clutter but made those items harder to find. I built a searchable desktop board with named spaces and favorites that points to my files without moving or reorganizing them."
      },
      {
        id: "sidecar",
        title: "Sidecar",
        summary: "A Windows dock for moving notes, links, and files between phone and laptop through Telegram Saved Messages.",
        visible: true,
        featured: false,
        featuredLabel: "Featured tool",
        image: "",
        actionLabel: "View source on GitHub",
        url: "https://github.com/devyflow/sidecar",
        projectSlug: "",
        whyBuilt: "I kept sending myself links and files, then reopening a whole chat app on my laptop to find them. I wanted a small dock that put those handoffs within reach using the Telegram app I already had on my phone. Sidecar uses Saved Messages for delivery, so there's no second phone app or separate transfer service to set up."
      }
    ]
  };
}

export function normalizeEngineering(content?: Partial<EngineeringContent>): EngineeringContent {
  const defaults = initialEngineeringContent();
  if (!content) return defaults;
  const sourceVersion = Number(content.schemaVersion ?? 0);
  const tools = Array.isArray(content.tools) ? content.tools
    .filter((tool: EngineerTool & { kind?: string }) => tool.id !== "json-desk" && tool.kind !== "json-desk")
    .map((tool, index): EngineerTool => ({
      id: tool.id || `tool-${index + 1}`,
      title: tool.title || "Untitled tool",
      summary: tool.summary || "",
      visible: tool.visible !== false,
      featured: tool.featured === true,
      featuredLabel: tool.featuredLabel || "Featured tool",
      image: sourceVersion < 2 && tool.id === "piksy" && tool.featured === true && !tool.image
        ? "/tools/piksy-feature.png"
        : tool.image || "",
      actionLabel: sourceVersion < 5 && tool.id === "sidecar" && !tool.url ? "View source on GitHub" : tool.actionLabel || `Open ${tool.title || "tool"}`,
      url: sourceVersion < 5 && tool.id === "sidecar" && !tool.url ? "https://github.com/devyflow/sidecar" : tool.url || "",
      projectSlug: tool.projectSlug || "",
      whyBuilt: typeof tool.whyBuilt === "string" ? tool.whyBuilt
        : sourceVersion < 4 ? defaults.tools.find(entry => entry.id === tool.id)?.whyBuilt : undefined,
    })) : defaults.tools;
  if (sourceVersion < 4) {
    for (const tool of defaults.tools.filter(entry => entry.id !== "piksy")) {
      if (!tools.some(existing => existing.id === tool.id)) tools.push(tool);
    }
  }
  const savedPortrait = normalizeWorkPortrait(content.homepage?.workPortrait);
  const savedAvailability = content.homepage?.availability;
  const savedDetails = content.experience?.details;
  const usesPreviousDetails = sourceVersion < 9 && Array.isArray(savedDetails) &&
    savedDetails.length === previousExperienceDetails.length && savedDetails.every((detail, i) => detail === previousExperienceDetails[i]);
  return {
    schemaVersion: 9,
    defaultTheme: sourceVersion >= 7 && content.defaultTheme === "light" ? "light" : "dark",
    activity: normalizeWorkActivity(content.activity),
    homepage: {
      ...defaults.homepage,
      ...content.homepage,
      availability: sourceVersion < 8 && savedAvailability === "Open to software engineering opportunities"
        ? defaults.homepage.availability : savedAvailability ?? defaults.homepage.availability,
      workPortrait: sourceVersion < 6 ? savedPortrait || defaultWorkPortrait : savedPortrait,
    },
    experience: {
      ...defaults.experience,
      ...(content.experience || {}),
      details: Array.isArray(savedDetails) && !usesPreviousDetails ? savedDetails : defaults.experience.details
    },
    tools
  };
}

export function normalizeWorkPortrait(value: unknown): string {
  if (typeof value !== "string") return "";
  if (value === defaultWorkPortrait || value === "/devyanshu-work-portrait-original.webp" || value === "/devyanshu-work-portrait.webp") return defaultWorkPortrait;
  if (value.startsWith("data:image/jpeg;base64,") && value.length <= 1_000_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}

export function validateWorkActivity(activity?: WorkActivitySettings) {
  if (activity?.githubAccount?.trim() && !githubAccount(activity.githubAccount)) throw new Error("Use a GitHub username for Activity.");
  for (const [key, platform] of [["xPosts", "x"], ["linkedinPosts", "linkedin"]] as const) {
    if (activity?.[key]?.some(post => (post.url.trim() || post.note.trim()) && !socialPostUrl(post.url, platform) && !(platform === "linkedin" && linkedinPostEmbedUrl(post.url)))) {
      throw new Error(platform === "x" ? "Use a direct public X post link for Activity." : "Use a public LinkedIn post link or official embed URL for Activity.");
    }
  }
}

export function validateEngineering(content: EngineeringContent) {
  validateWorkActivity(content.activity);
  const ids = content.tools.map((tool) => tool.id.trim());
  if (ids.some((id) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) || new Set(ids).size !== ids.length) {
    throw new Error("Engineering tools need unique lowercase IDs with hyphens.");
  }
  for (const tool of content.tools) {
    if (!tool.title.trim()) throw new Error("Every visible engineering tool needs a title.");
    for (const value of [tool.url, tool.image]) {
      if (!value || value.startsWith("/")) continue;
      try {
        const url = new URL(value);
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
      } catch {
        throw new Error(`Use a complete web address for ${tool.title}.`);
      }
    }
  }
  if (!content.homepage.intro.trim() || !content.homepage.location.trim()) throw new Error("The portfolio introduction and location are required.");
  if (!content.experience.company.trim() || !content.experience.role.trim()) throw new Error("The current experience needs a company and role.");
}
