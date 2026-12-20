import { ObjectId } from "mongodb";
import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { getDb } from "./mongodb";
import { readJsonWithLimit } from "./requestValidation";

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "admin";
}

export async function guardAdminRequest(request?: NextRequest) {
  let session;
  try {
    session = await getServerSession(authOptions);
  } catch {
    return NextResponse.json({ error: "Invalid or expired authentication session." }, { status: 401 });
  }
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (session.user?.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  if (request) {
    const { consumeRateLimit } = await import("./rateLimit");
    const ip = getRequestIp(request);
    const subject = String(session.user?.email || "admin");
    const limit = consumeAdminLimit();
    const result = await consumeRateLimit({
      key: `admin:${subject}:${ip}`,
      limit: limit.limit,
      windowMs: limit.windowMs
    });
    if (!result.allowed) {
      return NextResponse.json(
        { error: "Too many admin requests. Please wait and try again." },
        {
          status: 429,
          headers: {
            "Retry-After": String(result.retryAfterSeconds),
            "X-RateLimit-Limit": String(result.limit),
            "X-RateLimit-Remaining": "0"
          }
        }
      );
    }
  }

  return null;
}

function getRequestIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip")
    || request.headers.get("cf-connecting-ip")
    || "unknown";
}

function consumeAdminLimit() {
  const limit = Number.parseInt(process.env.ADMIN_RATE_LIMIT_MAX || "120", 10);
  const windowSeconds = Number.parseInt(process.env.ADMIN_RATE_LIMIT_WINDOW_SECONDS || "60", 10);
  return {
    limit: Number.isFinite(limit) && limit > 0 ? limit : 120,
    windowMs: (Number.isFinite(windowSeconds) && windowSeconds > 0 ? windowSeconds : 60) * 1000
  };
}

export async function listCollection(collectionName: string) {
  const db = await getDb();
  const docs = await db.collection(collectionName).find({}).sort({ order: 1, createdAt: -1 }).toArray();
  return NextResponse.json(docs.map(({ _id, ...doc }) => ({ id: _id.toString(), ...doc })));
}

export async function saveCollectionItem(request: NextRequest, collectionName: string) {
  const adminResponse = await guardAdminRequest(request);
  if (adminResponse) return adminResponse;

  const parsed = await readJsonWithLimit(request, 64 * 1024);
  if ("error" in parsed) return parsed.error;
  const body = parsed.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const source = body as Record<string, unknown>;
  const id = typeof source.id === "string" ? source.id : "";
  if (id && !ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid item id." }, { status: 400 });
  }

  const allowedFields = getCollectionFields(collectionName);
  const data = Object.fromEntries(
    Object.entries(source).filter(([key]) => key !== "id" && allowedFields.has(key))
  );
  for (const [key, value] of Object.entries(data)) {
    const maxLength = ["description", "overview", "why", "problem", "solution", "impact", "copy"].includes(key) ? 5000 : 1000;
    if (typeof value === "string" && value.length > maxLength) {
      return NextResponse.json({ error: `Field "${key}" is too long.` }, { status: 400 });
    }
  }

  for (const urlField of ["liveUrl", "githubUrl", "docsUrl", "image"]) {
    if (typeof data[urlField] === "string" && data[urlField] && !isSafeUrl(String(data[urlField]))) {
      return NextResponse.json({ error: `Field "${urlField}" must be a valid HTTP(S) URL.` }, { status: 400 });
    }
  }

  const normalizedData = {
    ...data,
    order: data.order === "" || data.order === undefined ? 0 : Number(data.order),
    level: data.level === "" || data.level === undefined ? undefined : Number(data.level),
    featured: data.featured === true || data.featured === "on" || data.featured === "true",
    visible: data.visible === undefined ? true : data.visible === true || data.visible === "on" || data.visible === "true",
    tags: typeof data.tags === "string" ? data.tags.split(",").map((tag: string) => tag.trim()).filter(Boolean).slice(0, 30) : data.tags,
    features: typeof data.features === "string" ? data.features.split(",").map((feature: string) => feature.trim()).filter(Boolean).slice(0, 30) : data.features
  };
  const db = await getDb();
  const now = new Date();

  if (id) {
    await db.collection(collectionName).updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...normalizedData, updatedAt: now } }
    );
    return NextResponse.json({ ok: true, id });
  }

  const result = await db.collection(collectionName).insertOne({ ...normalizedData, createdAt: now, updatedAt: now });
  return NextResponse.json({ ok: true, id: result.insertedId.toString() });
}

export async function deleteCollectionItem(request: NextRequest, collectionName: string) {
  const adminResponse = await guardAdminRequest(request);
  if (adminResponse) return adminResponse;

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid item id." }, { status: 400 });
  }

  const db = await getDb();
  await db.collection(collectionName).deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ ok: true });
}

function getCollectionFields(collectionName: string) {
  const shared = ["title", "name", "description", "order", "visible", "featured"];
  const fields: Record<string, string[]> = {
    projects: [...shared, "overview", "why", "problem", "solution", "impact", "features", "image", "tags", "liveUrl", "githubUrl", "docsUrl", "visualClass"],
    skills: ["name", "level", "order"],
    experience: ["role", "company", "period", "description", "order"]
  };
  return new Set(fields[collectionName] || shared);
}

function isSafeUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
