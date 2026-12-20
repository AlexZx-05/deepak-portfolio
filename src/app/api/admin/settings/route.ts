import { NextResponse, type NextRequest } from "next/server";
import { guardAdminRequest } from "../../../../lib/adminApi";
import { readJsonWithLimit } from "../../../../lib/requestValidation";
import { getDb } from "../../../../lib/mongodb";

export async function GET(request: NextRequest) {
  const adminResponse = await guardAdminRequest(request);
  if (adminResponse) return adminResponse;

  const key = request.nextUrl.searchParams.get("key");
  const db = await getDb();

  if (key) {
    return NextResponse.json((await db.collection("settings").findOne({ key })) ?? {});
  }

  const settings = await db.collection("settings").find({}).toArray();
  return NextResponse.json(settings.map(({ _id, ...setting }) => ({ id: _id.toString(), ...setting })));
}

export async function PUT(request: NextRequest) {
  const adminResponse = await guardAdminRequest(request);
  if (adminResponse) return adminResponse;

  const parsed = await readJsonWithLimit(request, 64 * 1024);
  if ("error" in parsed) return parsed.error;
  const body = parsed.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
  }
  const source = body as Record<string, unknown>;
  const key = typeof source.key === "string" ? source.key : "";
  const allowedKeys = new Set(["aiPrompt", "github", "socials", "availability"]);

  if (!key) {
    return NextResponse.json({ error: "Missing key" }, { status: 400 });
  }
  if (!allowedKeys.has(key)) {
    return NextResponse.json({ error: "Setting is not editable." }, { status: 400 });
  }

  if (key === "aiPrompt" && (typeof source.prompt !== "string" || source.prompt.length > 8000)) {
    return NextResponse.json({ error: "AI prompt must be text with 8,000 characters or fewer." }, { status: 400 });
  }
  if (key === "github" && (typeof source.username !== "string" || !/^[\w.-]{1,39}$/.test(source.username))) {
    return NextResponse.json({ error: "Enter a valid GitHub username." }, { status: 400 });
  }
  if (key === "socials") {
    for (const field of ["github", "linkedin", "x", "whatsapp", "instagram", "email"]) {
      const value = source[field];
      if (typeof value !== "string" || value.length > 500) {
        return NextResponse.json({ error: `Invalid ${field} profile.` }, { status: 400 });
      }
      if (field === "email") {
        if (value && !/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return NextResponse.json({ error: "Invalid email profile URL." }, { status: 400 });
        }
      } else if (field === "whatsapp") {
        if (value) {
          const digits = value.replace(/[^\d]/g, "");
          if (/^\d{8,15}$/.test(value.replace(/[\s()+-]/g, ""))) {
            continue;
          }
          try {
            const url = new URL(value);
            if (url.protocol !== "https:" || !/(^|\.)wa\.me$|api\.whatsapp\.com$/.test(url.hostname)) {
              return NextResponse.json({ error: "Invalid WhatsApp URL." }, { status: 400 });
            }
          } catch {
            if (!digits) {
              return NextResponse.json({ error: "Invalid WhatsApp URL." }, { status: 400 });
            }
          }
        }
      } else if (value) {
        try {
          const url = new URL(value);
          if (url.protocol !== "https:" && url.protocol !== "http:") {
            return NextResponse.json({ error: `Invalid ${field} profile URL.` }, { status: 400 });
          }
        } catch {
          return NextResponse.json({ error: `Invalid ${field} profile URL.` }, { status: 400 });
        }
      }
    }
  }

  const db = await getDb();
  await db.collection("settings").updateOne(
    { key },
    { $set: { ...source, key, updatedAt: new Date() } },
    { upsert: true }
  );

  return NextResponse.json({ ok: true });
}
