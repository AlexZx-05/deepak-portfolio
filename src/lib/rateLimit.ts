import { getDb } from "./mongodb";

type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
};

const memoryStore = new Map<string, { count: number; resetAt: number }>();

function positiveInteger(value: string | undefined, fallback: number) {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getIpAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip")
    || request.headers.get("cf-connecting-ip")
    || "unknown";
}

export function enforceRequestSize(request: Request, maxBytes: number) {
  const contentLength = request.headers.get("content-length");
  if (!contentLength) return true;
  const length = Number.parseInt(contentLength, 10);
  return Number.isFinite(length) && length <= maxBytes;
}

export function isSafeOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const host = request.headers.get("host");
    return Boolean(host && originUrl.host === host);
  } catch {
    return false;
  }
}

export async function consumeRateLimit({
  key,
  limit,
  windowMs
}: {
  key: string;
  limit: number;
  windowMs: number;
}): Promise<RateLimitResult> {
  const now = new Date();

  try {
    const db = await getDb();
    const collection = db.collection("rateLimits");
    void collection.createIndex({ resetAt: 1 }, { expireAfterSeconds: 0 }).catch(() => undefined);
    const resetAt = new Date(now.getTime() + windowMs);
    const record = await collection.findOneAndUpdate(
      { key },
      [
        {
          $set: {
            key,
            count: {
              $cond: [
                {
                  $lte: [
                    { $ifNull: ["$resetAt", new Date(0)] },
                    now
                  ]
                },
                1,
                { $add: [{ $ifNull: ["$count", 0] }, 1] }
              ]
            },
            resetAt: {
              $cond: [
                {
                  $lte: [
                    { $ifNull: ["$resetAt", new Date(0)] },
                    now
                  ]
                },
                resetAt,
                { $ifNull: ["$resetAt", resetAt] }
              ]
            },
            updatedAt: now
          }
        }
      ],
      { upsert: true, returnDocument: "after" }
    );
    const count = Number(record?.count || 0);
    const recordResetAt = record?.resetAt instanceof Date
      ? record.resetAt
      : resetAt;
    if (count > limit) {
      return {
        allowed: false,
        limit,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((recordResetAt.getTime() - now.getTime()) / 1000))
      };
    }
    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - count),
      retryAfterSeconds: Math.max(1, Math.ceil((recordResetAt.getTime() - now.getTime()) / 1000))
    };
  } catch {
    const resetAt = memoryStore.get(key);
    if (!resetAt || resetAt.resetAt <= now.getTime()) {
      memoryStore.set(key, { count: 1, resetAt: now.getTime() + windowMs });
      return { allowed: true, limit, remaining: limit - 1, retryAfterSeconds: Math.ceil(windowMs / 1000) };
    }
    if (resetAt.count >= limit) {
      return {
        allowed: false,
        limit,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((resetAt.resetAt - now.getTime()) / 1000))
      };
    }
    resetAt.count += 1;
    memoryStore.set(key, resetAt);
    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - resetAt.count),
      retryAfterSeconds: Math.max(1, Math.ceil((resetAt.resetAt - now.getTime()) / 1000))
    };
  }
}

export function getPublicRateLimit(name: "contact" | "chat" | "auth" | "testimonials") {
  const limits = {
    contact: {
      limit: positiveInteger(process.env.CONTACT_RATE_LIMIT_MAX, 5),
      windowMs: positiveInteger(process.env.CONTACT_RATE_LIMIT_WINDOW_SECONDS, 600) * 1000
    },
    chat: {
      limit: positiveInteger(process.env.CHAT_RATE_LIMIT_MAX, 12),
      windowMs: positiveInteger(process.env.CHAT_RATE_LIMIT_WINDOW_SECONDS, 600) * 1000
    },
    auth: {
      limit: positiveInteger(process.env.AUTH_RATE_LIMIT_MAX, 5),
      windowMs: positiveInteger(process.env.AUTH_RATE_LIMIT_WINDOW_SECONDS, 600) * 1000
    },
    testimonials: {
      limit: positiveInteger(process.env.TESTIMONIAL_RATE_LIMIT_MAX, 3),
      windowMs: positiveInteger(process.env.TESTIMONIAL_RATE_LIMIT_WINDOW_SECONDS, 600) * 1000
    }
  };
  return limits[name];
}
