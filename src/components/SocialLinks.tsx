import { GlassCard } from "@/components/GlassCard";
import type { ShopConfig } from "@/types/shop";

export function SocialLinks({ shop }: { shop: ShopConfig }) {
  const rows = [
    { label: "Join WhatsApp Community", sub: "Drops & offers", href: shop.links.whatsapp },
    { label: "Follow on Instagram", sub: "New arrivals", href: shop.links.instagram },
    { label: "Visit Facebook Page", sub: "Updates", href: shop.links.facebook },
    { label: "Get Directions", sub: "Find the store", href: shop.links.location },
  ].filter((r) => Boolean(r.href));

  if (rows.length === 0) return null;

  return (
    <GlassCard className="!p-2">
      <ul className="divide-y divide-white/5">
        {rows.map((r) => (
          <li key={r.label}>
            <a
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl px-4 py-3 transition active:scale-[0.99] active:bg-white/5"
            >
              <span className="min-w-0 text-left">
                <span className="block truncate text-[14px] font-medium text-white">
                  {r.label}
                </span>
                <span className="block truncate text-[12px] text-white/45">
                  {r.sub}
                </span>
              </span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                className="shrink-0 text-white/35"
                aria-hidden="true"
              >
                <path
                  d="M9 6l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}