import { visitorId } from "@/lib/visitor-counter";
import { visitorNumberOrTotal } from "@/lib/visitor-storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };

async function count(id?: string) {
  try { return Response.json({ [id ? "visitorNumber" : "total"]: await visitorNumberOrTotal(id) }, { headers }); }
  catch { return Response.json({ error: "Counter unavailable" }, { status: 503, headers }); }
}
export async function GET() { return count(); }

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const target = new URL(request.url);
  // Next may normalize a loopback address to localhost in request.url.
  const expected = `${target.protocol}//${request.headers.get("host") ?? target.host}`;
  if ((!origin || (origin !== expected && origin !== target.origin)) || request.headers.get("sec-fetch-site") === "cross-site")
    return new Response(null, { status: 403, headers });
  // A fixed-size header keeps the endpoint independent of request bodies.
  const id = request.headers.get("x-portfolio-visitor");
  if (!visitorId(id)) return new Response(null, { status: 400, headers });
  return count(id);
}
