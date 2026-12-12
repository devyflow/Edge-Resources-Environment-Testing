export const workDemoOrigins = [
  "https://glucotwin.vercel.app",
  "https://raktsetup.vercel.app",
  "https://nyc-mobility-lakehouse.vercel.app",
  "https://paridhi-devyflow.vercel.app",
  "https://cravenchat.vercel.app",
  "https://www.piksy.xyz",
] as const;

export function workDemoLinks(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    if (url.origin === "https://piksy.xyz") url.hostname = "www.piksy.xyz";
    return { external: url.href, frame: workDemoOrigins.some(origin => url.origin === origin) ? url.href : null };
  } catch {
    return null;
  }
}

export const desktopPreview = { width: 1200, height: 750 };
export const phonePreview = { width: 390, height: 844 };

export function previewScale(width: number, height: number, viewport: typeof desktopPreview) {
  return Math.max(0, Math.min(1, width / viewport.width, height / viewport.height));
}
