import NextAuth from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { consumeRateLimit, getIpAddress, getPublicRateLimit } from "../../../../lib/rateLimit";
import { rejectUnsafeRequest } from "../../../../lib/requestValidation";

const handler = NextAuth(authOptions);

export const GET = handler;

export async function POST(request: NextRequest) {
  const unsafeResponse = rejectUnsafeRequest(request, 16 * 1024);
  if (unsafeResponse) return unsafeResponse;
  let text: string;
  try {
    text = await request.text();
  } catch {
    return NextResponse.json({ error: "Invalid sign-in request." }, { status: 400 });
  }
  if (new TextEncoder().encode(text).length > 16 * 1024) {
    return NextResponse.json({ error: "Request payload is too large." }, { status: 413 });
  }

  const rateLimit = getPublicRateLimit("auth");
  const rateResult = await consumeRateLimit({
    key: `auth-verify:${getIpAddress(request)}`,
    limit: rateLimit.limit,
    windowMs: rateLimit.windowMs
  });
  if (!rateResult.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(rateResult.retryAfterSeconds) } }
    );
  }

  const replayRequest = new NextRequest(request.url, {
    method: "POST",
    headers: request.headers,
    body: text
  });
  return handler(replayRequest);
}
