import { NextResponse, type NextRequest } from "next/server";
import { enforceRequestSize, isSafeOrigin } from "./rateLimit";

export function rejectUnsafeRequest(request: NextRequest, maxBytes: number) {
  if (!isSafeOrigin(request)) {
    return NextResponse.json({ error: "Cross-origin requests are not allowed." }, { status: 403 });
  }
  if (!enforceRequestSize(request, maxBytes)) {
    return NextResponse.json({ error: "Request payload is too large." }, { status: 413 });
  }
  return null;
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

export function isValidHttpUrl(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export async function readJsonWithLimit(request: NextRequest, maxBytes: number) {
  const unsafeResponse = rejectUnsafeRequest(request, maxBytes);
  if (unsafeResponse) return { error: unsafeResponse };

  let text: string;
  try {
    text = await request.text();
  } catch {
    return { error: NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 }) };
  }

  if (new TextEncoder().encode(text).length > maxBytes) {
    return { error: NextResponse.json({ error: "Request payload is too large." }, { status: 413 }) };
  }

  try {
    return { body: JSON.parse(text) as unknown };
  } catch {
    return { error: NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 }) };
  }
}
