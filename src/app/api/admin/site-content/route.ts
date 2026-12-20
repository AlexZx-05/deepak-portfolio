import { NextResponse, type NextRequest } from "next/server";
import { guardAdminRequest } from "../../../../lib/adminApi";
import { normalizeSiteContent } from "../../../../lib/content";
import { readJsonWithLimit } from "../../../../lib/requestValidation";
import { getDb } from "../../../../lib/mongodb";

export async function GET(request: NextRequest) {
  const adminResponse = await guardAdminRequest(request);
  if (adminResponse) return adminResponse;

  const db = await getDb();
  const setting = await db.collection("settings").findOne({ key: "siteContent" });
  return NextResponse.json(normalizeSiteContent(setting?.content));
}

export async function PUT(request: NextRequest) {
  const adminResponse = await guardAdminRequest(request);
  if (adminResponse) return adminResponse;

  const parsed = await readJsonWithLimit(request, 512 * 1024);
  if ("error" in parsed) return parsed.error;
  const body = parsed.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Site content must be a JSON object." }, { status: 400 });
  }

  const content = normalizeSiteContent(body);
  const db = await getDb();
  await db.collection("settings").updateOne(
    { key: "siteContent" },
    { $set: { key: "siteContent", content, updatedAt: new Date() } },
    { upsert: true }
  );

  return NextResponse.json({ ok: true });
}
