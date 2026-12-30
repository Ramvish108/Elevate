"use client";

import { buildVCard } from "@/lib/vcard";
import type { ShopConfig } from "@/types/shop";
import { GlassCard } from "@/components/GlassCard";
import { SectionHeader } from "@/components/SectionHeader";

export function SaveContactCard({ shop }: { shop: ShopConfig }) {
  function saveContact() {
    const vcard = buildVCard({
      name: shop.name,
      org: shop.name,
      title: "Menswear Store",
      phone: shop.contact?.phone,
      whatsapp: shop.contact?.whatsapp,
      email: shop.contact?.email,
      address: shop.contact?.address,
      website: shop.links?.website,
      instagram: shop.links?.instagram,
    });

    const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${shop.slug}-contact.vcf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <GlassCard>
      <SectionHeader
        eyebrow="Save Contact"
        title="Add ELEVATE to your phone"
        hint="One tap saves our number, address, and socials to your contacts."
      />
      <button type="button" onClick={saveContact} className="btn-gold">
        Save Contact (.vcf)
      </button>
      <p className="mt-3 text-[11px] text-white/40">
        Works on Android, iPhone, and desktop. Open the downloaded file to add
        the contact.
      </p>
    </GlassCard>
  );
}