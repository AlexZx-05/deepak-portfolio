import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "../../../lib/mongodb";
import { consumeRateLimit, getIpAddress, getPublicRateLimit } from "../../../lib/rateLimit";
import { readJsonWithLimit } from "../../../lib/requestValidation";

const defaultPrompt = "You are Deepak Sharma's portfolio assistant. Answer questions about his work, skills, services, and contact options clearly and briefly.";
const responseGuidelines = "Keep replies professional, concise, and easy to scan. Use Markdown headings and short bullet lists when they improve readability; avoid tables for ordinary descriptions and never output HTML. Do not invent personal details, experience, skills, or contact information that are not available in the portfolio.";

async function getSystemPrompt() {
  try {
    const db = await getDb();
    const setting = await db.collection("settings").findOne({ key: "aiPrompt" });
    return String(setting?.prompt || defaultPrompt);
  } catch {
    return defaultPrompt;
  }
}

export async function POST(request: NextRequest) {
  const rateLimit = getPublicRateLimit("chat");
  const rateResult = await consumeRateLimit({
    key: `chat:${getIpAddress(request)}`,
    limit: rateLimit.limit,
    windowMs: rateLimit.windowMs
  });
  if (!rateResult.allowed) {
    return NextResponse.json(
      { error: "You're sending messages too quickly. Please wait a moment and try again." },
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

  const apiKey = process.env.GROQ_API_KEY;
  const parsed = await readJsonWithLimit(request, 16 * 1024);
  if ("error" in parsed) {
    return parsed.error;
  }
  const body = parsed.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Send a valid chat message." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const message = typeof payload.message === "string" ? payload.message.trim() : "";

  if (!message) {
    return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
  }
  if (message.length > 2000) {
    return NextResponse.json({ error: "Message is too long. Use 2,000 characters or fewer." }, { status: 400 });
  }

  if (!apiKey) {
    return NextResponse.json({ reply: "AI chat is not configured yet. Please add GROQ_API_KEY." });
  }

  const systemPrompt = `${await getSystemPrompt()}\n\n${responseGuidelines}`;
  const history = Array.isArray(payload.history) ? payload.history.slice(-10) : [];
  const validHistory = history.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const item = entry as Record<string, unknown>;
    if (item.role !== "user" && item.role !== "assistant") return [];
    if (typeof item.text !== "string" || item.text.trim().length === 0 || item.text.length > 2000) return [];
    return [{ role: item.role, content: item.text.trim() }];
  });
  const historyCharacterCount = validHistory.reduce((total, item) => total + item.content.length, 0);
  if (historyCharacterCount + message.length > 12_000) {
    return NextResponse.json(
      { error: "The conversation is too long. Start a new chat and try again." },
      { status: 400 }
    );
  }

  let response: Response;
  try {
    response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        max_tokens: 500,
        messages: [
          { role: "system", content: systemPrompt },
          ...validHistory,
          { role: "user", content: message }
        ]
      }),
      signal: AbortSignal.timeout(20_000)
    });
  } catch {
    return NextResponse.json(
      { error: "The AI service is temporarily unavailable. Please try again shortly." },
      { status: 502 }
    );
  }

  if (!response.ok) {
    console.error(`Groq chat request failed with status ${response.status}.`);
    const error = response.status === 401 || response.status === 403
      ? "The AI provider rejected its credentials. Check GROQ_API_KEY in .env.local."
      : response.status === 429
        ? "The AI service is rate-limited or its quota has been reached. Try again later."
        : response.status === 400 || response.status === 404
          ? "The AI provider rejected the configured model or request. Check the Groq model configuration."
          : "The AI service is temporarily unavailable. Please try again shortly.";

    return NextResponse.json({ error }, { status: 502 });
  }

  let data: { choices?: Array<{ message?: { content?: string } }> };
  try {
    data = await response.json();
  } catch {
    return NextResponse.json(
      { error: "The AI service returned an invalid response. Please try again." },
      { status: 502 }
    );
  }
  const reply = data.choices?.[0]?.message?.content?.trim();
  return NextResponse.json({ reply: reply || "I could not generate a reply." });
}