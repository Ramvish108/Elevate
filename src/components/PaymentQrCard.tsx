import { QRCodeSVG } from "qrcode.react";
import { buildUpiUri } from "@/lib/upi";
import { GlassCard } from "@/components/GlassCard";
import { SectionHeader } from "@/components/SectionHeader";
import type { ShopConfig } from "@/types/shop";

export function PaymentQrCard({ shop }: { shop: ShopConfig }) {
  const vpa = shop.payment.vpa?.trim() ?? "";
  const vpaConfigured =
    vpa.length > 0 && !/YOUR_UPI_ID/i.test(vpa) && vpa.includes("@");
  const upiUri = buildUpiUri({
    vpa,
    payeeName: shop.payment.payeeName,
    note: shop.payment.note,
    mc: "5999",
  });

  return (
    <GlassCard>
      <SectionHeader
        eyebrow="UPI Payment"
        title="Scan to pay"
        hint="Scan with any UPI app and enter the amount there."
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v6h-6v-2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        }
      />

      {vpaConfigured ? (
        <div className="mx-auto w-fit rounded-2xl bg-white p-4">
          <QRCodeSVG value={upiUri} size={240} level="H" marginSize={4} />
        </div>
      ) : (
        <p role="alert" className="text-center text-sm text-red-200">
          Payment QR is unavailable. Configure the merchant UPI ID in the shop settings.
        </p>
      )}

      {vpaConfigured && (
        <p className="mt-3 text-center text-[11px] leading-relaxed text-white/40">
          Verify the payee name in your UPI app before confirming payment.
        </p>
      )}
    </GlassCard>
  );
}