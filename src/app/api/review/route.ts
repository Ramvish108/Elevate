import { NextResponse } from "next/server";
import { z } from "zod";
import { getShop } from "@/lib/shop";
import { reviewLimiter } from "@/lib/rate-limit";
import { buildReviewPrompt, templateDrafts } from "@/lib/review";

const Body = z.object({
  slug: z.string().max(80),
  rating: z.number().int().min(1).max(5),
  tags: z.array(z.string().max(40)).max(8).default([]),
  notes: z.string().max(400).default(""),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const { success } = await reviewLimiter.limit(`ip:${ip}`);
  if (!success) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { slug, ...rest } = body.data;
  let input;
  try { input = { ...rest, businessName: getShop(slug).name }; }
  catch { return NextResponse.json({ error: "Shop not found" }, { status: 404 }); }

  const seed = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const prompt = buildReviewPrompt(input, seed);

  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("no key");
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 1.0,
          topP: 0.95,
          candidateCount: 1,
        },
      }),
      signal: AbortSignal.timeout(5500),
    });
    if (!res.ok) throw new Error(`gemini ${res.status}`);
    const json = await res.json();
    const out = JSON.parse(json.candidates[0].content.parts[0].text);
    const drafts = z.array(z.string()).min(3).parse(out.drafts).slice(0, 3);
    return NextResponse.json({ drafts });
  } catch (e) {
    console.warn("AI fallback:", e instanceof Error ? e.name : "error");
    return NextResponse.json({ drafts: templateDrafts(input), fallback: true });
  }
}
