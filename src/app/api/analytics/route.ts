import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "../../../lib/mongodb";
import { consumeRateLimit, getIpAddress } from "../../../lib/rateLimit";
import { readJsonWithLimit } from "../../../lib/requestValidation";

export async function POST(request: NextRequest) {
  const rateResult = await consumeRateLimit({
    key: `analytics:${getIpAddress(request)}`,
    limit: 60,
    windowMs: 60 * 1000
  });
  if (!rateResult.allowed) {
    return NextResponse.json({ error: "Too many analytics events." }, { status: 429 });
  }
  const parsed = await readJsonWithLimit(request, 8 * 1024);
  if ("error" in parsed) return parsed.error;
  const body = parsed.body;
  const payload = body && typeof body === "object" && !Array.isArray(body)
    ? body as Record<string, unknown>
    : {};
  const section = typeof payload.section === "string" ? payload.section.slice(0, 80) : "page";
  const country = request.headers.get("x-vercel-ip-country") || request.headers.get("cf-ipcountry") || "Unknown";
  const db = await getDb();

  await db.collection("analytics").insertOne({
    section,
    country,
    path: typeof payload.path === "string" ? payload.path.slice(0, 200) : "/",
    userAgent: request.headers.get("user-agent") || "",
    createdAt: new Date()
  });

  return NextResponse.json({ ok: true });
}
