import "server-only";
import { readFileSync } from "fs";
import path from "path";
import type { ShopConfig } from "@/types/shop";

export function getShop(slug: string): ShopConfig {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error("bad slug");
  return JSON.parse(readFileSync(path.join(process.cwd(), "content", "shops", `${slug}.json`), "utf-8"));
}
