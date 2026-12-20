import { NextResponse, type NextRequest } from "next/server";
import { guardAdminRequest } from "../../../../lib/adminApi";
import { readJsonWithLimit } from "../../../../lib/requestValidation";
import { getDb } from "../../../../lib/mongodb";

export async function GET() {
  const db = await getDb();
  const hero = await db.collection("hero").findOne({ key: "main" });
  return NextResponse.json(hero ?? {});
}

export async function PUT(request: NextRequest) {
  const adminResponse = await guardAdminRequest(request);
  if (adminResponse) return adminResponse;

  const parsed = await readJsonWithLimit(request, 64 * 1024);
  if ("error" in parsed) return parsed.error;
  const body = parsed.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid hero payload." }, { status: 400 });
  }
  const source = body as Record<string, unknown>;
  const allowed = ["eyebrow", "name", "role", "copy", "primaryCta", "image"];
  const update = Object.fromEntries(Object.entries(source).filter(([key]) => allowed.includes(key)));
  for (const [key, value] of Object.entries(update)) {
    if (typeof value !== "string" || value.length > (key === "copy" ? 2000 : 500)) {
      return NextResponse.json({ error: `Invalid ${key}.` }, { status: 400 });
    }
  }
  const db = await getDb();
  await db.collection("hero").updateOne(
    { key: "main" },
    { $set: { ...update, key: "main", updatedAt: new Date() } },
    { upsert: true }
  );
  return NextResponse.json({ ok: true });
}
