import { NextResponse, type NextRequest } from "next/server";
import { guardAdminRequest } from "../../../../lib/adminApi";
import { readJsonWithLimit } from "../../../../lib/requestValidation";
import { getDb } from "../../../../lib/mongodb";

export async function GET() {
  const db = await getDb();
  const availability = await db.collection("settings").findOne({ key: "availability" });
  return NextResponse.json(availability ?? {});
}

export async function PUT(request: NextRequest) {
  const adminResponse = await guardAdminRequest(request);
  if (adminResponse) return adminResponse;

  const parsed = await readJsonWithLimit(request, 16 * 1024);
  if ("error" in parsed) return parsed.error;
  const body = parsed.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid availability payload." }, { status: 400 });
  }
  const source = body as Record<string, unknown>;
  const text = typeof source.text === "string" ? source.text.trim() : "";
  const status = typeof source.status === "string" ? source.status : "";
  if (text.length > 120 || !["available", "busy", "hidden"].includes(status) || typeof source.visible !== "boolean") {
    return NextResponse.json({ error: "Invalid availability settings." }, { status: 400 });
  }
  const db = await getDb();
  await db.collection("settings").updateOne(
    { key: "availability" },
    { $set: { text, status, visible: source.visible, key: "availability", updatedAt: new Date() } },
    { upsert: true }
  );
  return NextResponse.json({ ok: true });
}
