import { NextResponse } from "next/server";
import { getShop } from "@/lib/shop";
import { isSet } from "@/types/shop";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ target: string }> }) {
  const { target } = await params;
  const shop = getShop("elevate-menswear");
  const map = new Map(Object.entries({ ...shop.links, review: shop.google.reviewUrl }));
  const url = map.get(target);
  return isSet(url) ? NextResponse.redirect(url, 302) : NextResponse.json({ error: "Not set up yet" }, { status: 404 });
}
