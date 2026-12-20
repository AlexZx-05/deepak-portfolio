import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "../../../lib/mongodb";
import { consumeRateLimit, getIpAddress, getPublicRateLimit } from "../../../lib/rateLimit";
import { isValidEmail, readJsonWithLimit } from "../../../lib/requestValidation";

async function sendNotification(message: { name: string; email: string; message: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";

  if (!apiKey || !to) {
    return;
  }

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to,
      subject: `Portfolio message from ${message.name}`,
      reply_to: message.email,
      text: `Name: ${message.name}\nEmail: ${message.email}\n\n${message.message}`
    }),
    signal: AbortSignal.timeout(10_000)
  });
}

export async function POST(request: NextRequest) {
  const rateLimit = getPublicRateLimit("contact");
  const rateResult = await consumeRateLimit({
    key: `contact:${getIpAddress(request)}`,
    limit: rateLimit.limit,
    windowMs: rateLimit.windowMs
  });
  if (!rateResult.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait before trying again." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateResult.retryAfterSeconds),
          "X-RateLimit-Limit": String(rateResult.limit),
          "X-RateLimit-Remaining": "0"
        }
      }
    );
  }

  const parsed = await readJsonWithLimit(request, 16 * 1024);
  if ("error" in parsed) return parsed.error;
  const body = parsed.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid contact message." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  if (typeof payload.website === "string" && payload.website.trim()) {
    return NextResponse.json({ error: "Unable to submit the message." }, { status: 400 });
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: "Name must be between 2 and 80 characters." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (message.length < 10 || message.length > 2000) {
    return NextResponse.json({ error: "Message must be between 10 and 2,000 characters." }, { status: 400 });
  }

  const db = await getDb();
  await db.collection("messages").insertOne({
    name,
    email,
    message,
    read: false,
    createdAt: new Date()
  });

  await sendNotification({ name, email, message }).catch(() => undefined);

  return NextResponse.json({ ok: true });
}
