import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "../../../lib/mongodb";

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
  const apiKey = process.env.GROQ_API_KEY;
  const body = await request.json();
  const message = String(body.message || "").trim();

  if (!message) {
    return NextResponse.json({ error: "Missing message" }, { status: 400 });
  }

  if (!apiKey) {
    return NextResponse.json({ reply: "AI chat is not configured yet. Please add GROQ_API_KEY." });
  }

  const systemPrompt = `${await getSystemPrompt()}\n\n${responseGuidelines}`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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
        { role: "user", content: message }
      ]
    })
  });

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

  const data = await response.json();
  const reply = data.choices?.[0]?.message?.content?.trim();
  return NextResponse.json({ reply: reply || "I could not generate a reply." });
}