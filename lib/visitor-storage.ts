import "server-only";
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { displayTotal } from "./visitor-counter";

const digest = (value: string) => createHash("sha256").update(value).digest("hex");

// The loopback preview has a single server. Serialize allocations, including
// migration of the original empty markers, so simultaneous tabs agree.
let previewQueue = Promise.resolve();
async function previewNumber(dir: string, fingerprint: string | null) {
  await mkdir(dir, { recursive: true });
  const names = (await readdir(dir)).filter(name => /^[a-f0-9]{64}$/.test(name));
  if (!fingerprint) return displayTotal(names.length);
  if (names.includes(fingerprint)) {
    const stored = Number(await readFile(join(dir, fingerprint), "utf8"));
    if (stored >= displayTotal(0)) return stored;
    const ordered = await Promise.all(names.map(async name => ({ name, time: (await stat(join(dir, name))).birthtimeMs })));
    ordered.sort((a,b) => a.time - b.time || a.name.localeCompare(b.name));
    const number = displayTotal(ordered.findIndex(row => row.name === fingerprint) + 1);
    await writeFile(join(dir, fingerprint), String(number));
    return number;
  }
  const number = displayTotal(names.length + 1);
  await writeFile(join(dir, fingerprint), String(number), { flag: "wx" });
  return number;
}

export async function visitorNumberOrTotal(id?: string) {
  const fingerprint = id ? digest(id.toLowerCase()) : null;
  if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_CONTENT_MODE === "local") {
    const dir = join(tmpdir(), "devyflow-visitor-preview", digest(process.cwd()).slice(0, 16));
    const result = previewQueue.then(() => previewNumber(dir, fingerprint));
    previewQueue = result.then(() => {}, () => {});
    return result;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const secret = process.env.VISITOR_COUNTER_SECRET;
  if (!url || !key || !secret) throw new Error("Counter not configured");
  const response = await fetch(new URL("/rest/v1/rpc/portfolio_visitor_count", url), {
    method: "POST", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ counter_secret: secret, browser_hash: fingerprint }), cache: "no-store", signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw new Error("Counter unavailable");
  const result: unknown = await response.json();
  if (typeof result !== "number" || !Number.isSafeInteger(result) || result < displayTotal(0)) throw new Error("Invalid counter response");
  return result;
}
