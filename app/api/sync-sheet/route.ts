import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getClientIp,
  sanitizeSpreadsheetCell,
  verifySameOrigin,
} from "@/lib/security";

const syncSheetSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().email("Valid email is required").max(160),
  rating: z.number().int().min(1, "Rating must be between 1 and 5").max(5),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1000),
});

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const clientIp = getClientIp(request);
  const rate = checkRateLimit(`sync-sheet:${clientIp}`, 5, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many review submissions. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = syncSheetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid feedback submission" },
      { status: 400 }
    );
  }

  const sanitizedPayload = {
    name: sanitizeSpreadsheetCell(parsed.data.name),
    email: sanitizeSpreadsheetCell(parsed.data.email),
    rating: parsed.data.rating,
    message: sanitizeSpreadsheetCell(parsed.data.message),
  };

  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  if (!scriptUrl || scriptUrl.includes("your-google-apps-script")) {
    return NextResponse.json({ success: true, mocked: true });
  }

  try {
    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(sanitizedPayload),
      redirect: "follow",
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("Google Script API Error:", text);
      return NextResponse.json({ error: "Failed to sync with Sheet" }, { status: 502 });
    }

    return NextResponse.json({ success: true, mocked: false });
  } catch (error) {
    console.error("Sync Sheet API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
