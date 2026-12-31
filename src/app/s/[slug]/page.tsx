import { notFound } from "next/navigation";
import Image from "next/image";

import { getShop } from "@/lib/shop";
import { PaymentQrCard } from "@/components/PaymentQrCard";
import { ReviewCard } from "@/components/ReviewCard";
import { SocialLinks } from "@/components/SocialLinks";
import { SaveContactCard } from "@/components/SaveContactCard";
import { LeadFormCard } from "@/components/LeadFormCard";
import { VisitPing } from "@/components/VisitPing";

import type { ShopConfig } from "@/types/shop";

export default async function ShopPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let shop: ShopConfig;
  try {
    shop = getShop(slug);
  } catch {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-md px-4 pb-12 pt-8 sm:max-w-lg sm:px-5">
      {/* Increment visitor counter once per mount */}
      <VisitPing />

      <header className="mb-6 flex animate-fade-up items-center gap-3">
        {shop.logo ? (
          <Image
            src={shop.logo}
            alt={`${shop.name} logo`}
            width={640}
            height={640}
            priority
            className="h-16 w-16 shrink-0 rounded-full border border-gold-500/30 bg-white object-cover"
          />
        ) : (
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-gold-500/30 bg-gradient-to-b from-white/10 to-white/0 text-lg font-bold gold-text">
            E
          </div>
        )}
        <div className="min-w-0 text-left">
          <h1 className="truncate text-[18px] font-semibold tracking-tight text-white">
            {shop.name}
          </h1>
          {shop.tagline && (
            <p className="truncate text-[12px] text-white/50">{shop.tagline}</p>
          )}
        </div>
      </header>

      <div className="space-y-4">
        <div className="animate-fade-up [animation-delay:60ms]">
          <PaymentQrCard shop={shop} />
        </div>

        <div className="animate-fade-up [animation-delay:120ms]">
          <ReviewCard shop={shop} />
        </div>

        <div className="animate-fade-up [animation-delay:180ms]">
          <SocialLinks shop={shop} />
        </div>

        <div className="animate-fade-up [animation-delay:240ms]">
          <SaveContactCard shop={shop} />
        </div>

        <div className="animate-fade-up [animation-delay:300ms]">
          <LeadFormCard source="elevate-qr-hub" />
        </div>
      </div>

      <footer className="mt-8 space-y-1.5 text-center text-[11px] leading-relaxed text-white/35">
        <p>
          Payments complete inside your UPI app. ELEVATE does not receive
          automatic confirmation on this page.
        </p>
        <p>© 2027 ELEVATE MENS WEAR</p>
        <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 pt-2">
          <span>Developed by</span>
          <a
            href="https://www.instagram.com/rv_studio_69?avpt=NXk1cGNoMW9mcm95"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit rv_studio_69 on Instagram"
            className="inline-flex items-center gap-1 text-gold-300 hover:text-gold-200"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="3"
                y="3"
                width="18"
                height="18"
                rx="5"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <circle
                cx="12"
                cy="12"
                r="4"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <circle cx="17.5" cy="6.7" r="1" fill="currentColor" />
            </svg>
            rv_studio_69
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="mailto:rv7029919@gmail.com"
            className="text-gold-300 hover:text-gold-200"
          >
            rv7029919@gmail.com
          </a>
        </p>
      </footer>
    </main>
  );
}