import { NextResponse } from "next/server";
import { incrementVisit, getVisitCount } from "@/lib/visitor-counter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const count = await incrementVisit();
    return NextResponse.json({ count });
  } catch {
    return NextResponse.json({ error: "counter unavailable" }, { status: 503 });
  }
}

export async function GET() {
  try {
    const count = await getVisitCount();
    return NextResponse.json({ count });
  } catch {
    return NextResponse.json({ count: 0 });
  }
}