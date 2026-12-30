import { NextResponse } from "next/server";
import { z } from "zod";
import { leadLimiter } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  name: z.string().min(1).max(80),
  phone: z.string().min(7).max(15),
  whatsapp: z.string().min(7).max(15).optional(),
  source: z.string().max(40).default("qr-hub"),
});

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  const { success } = await leadLimiter.limit(`ip:${ip}`);
  if (!success) {
    return NextResponse.json(
      { error: "Too many submissions. Try again later." },
      { status: 429 }
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = Body.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { name, phone, whatsapp, source } = parsed.data;

  // Normalise Indian numbers: keep digits, prepend +91 if 10 digits
  const normalisedPhone = normaliseIndianPhone(phone);
  const normalisedWhatsApp = normaliseIndianPhone(whatsapp || phone);

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error("[lead] GOOGLE_SHEETS_WEBHOOK_URL is not set");
    return NextResponse.json(
      { error: "Sheet not configured" },
      { status: 503 }
    );
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone: normalisedPhone,
        whatsapp: normalisedWhatsApp,
        source,
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });

    const text = await res.text();

    if (!res.ok) {
      console.error(
        "[lead] sheets http error",
        res.status,
        text.slice(0, 300)
      );
      throw new Error(`sheets http ${res.status}`);
    }

    // Apps Script always returns HTTP 200, even when doPost hits an error.
    // The real success flag is inside the JSON body: { ok: true | false }.
    let payload: { ok?: boolean; error?: string } | null = null;
    try {
      payload = JSON.parse(text);
    } catch {
      console.error("[lead] sheets non-json response", text.slice(0, 300));
      throw new Error("sheets returned non-json (likely an HTML login page)");
    }

    if (!payload || payload.ok !== true) {
      console.error("[lead] sheets reported failure", payload);
      throw new Error(payload?.error ?? "sheets returned ok:false");
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown error";
    console.error("[lead] webhook failed:", msg);

    return NextResponse.json(
      {
        error: "Could not save. Please try again.",
        ...(process.env.NODE_ENV !== "production" ? { debug: msg } : {}),
      },
      { status: 502 }
    );
  }
}

function normaliseIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.startsWith("91") && digits.length === 12) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 11)
    return `+91${digits.slice(1)}`;
  return `+${digits}`;
}