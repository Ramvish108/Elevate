"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { buildUpiUri } from "@/lib/upi";
import { GlassCard } from "@/components/GlassCard";
import { SectionHeader } from "@/components/SectionHeader";
import type { ShopConfig } from "@/types/shop";
import {
  launchAppWithFallback,
  isIOS,
  isInAppBrowser,
} from "@/lib/app-launcher";

const APPS = [
  { id: "gpay", label: "Google Pay" },
  { id: "phonepe", label: "PhonePe" },
  { id: "whatsapp", label: "WhatsApp Pay" },
  { id: "paytm", label: "Paytm" },
  { id: "bhim", label: "BHIM" },
  { id: "any", label: "Any UPI app" },
] as const;

type AppId = (typeof APPS)[number]["id"];

function makeReference(): string {
  return `TXN${Date.now()}${Math.floor(Math.random() * 10000)}`.slice(0, 35);
}

export function PayCard({ shop }: { shop: ShopConfig }) {
  const fixed =
    typeof shop.payment.fixedAmount === "number" &&
    shop.payment.fixedAmount > 0
      ? shop.payment.fixedAmount
      : null;

  const [amount, setAmount] = useState<number | "">(fixed ?? "");
  const [reference, setReference] = useState<string>(() => makeReference());
  const [showQr, setShowQr] = useState(false);
  const [launching, setLaunching] = useState<AppId | null>(null);
  const [status, setStatus] = useState<string>("");
  const [qrError, setQrError] = useState("");
  const [downloading, setDownloading] = useState(false);

  // Hydration-safe device flags
  const [ios, setIos] = useState(false);
  const [inApp, setInApp] = useState(false);

  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIos(isIOS());
    setInApp(isInAppBrowser());
  }, []);

  // Lock body scroll while QR modal is open
  useEffect(() => {
    if (!showQr) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showQr]);

  // Close modal with Escape
  useEffect(() => {
    if (!showQr) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowQr(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showQr]);

  const vpa = shop.payment.vpa?.trim() ?? "";
  const vpaConfigured =
    vpa.length > 0 && !/YOUR_UPI_ID/i.test(vpa) && vpa.includes("@");

  const hasFixedAmount = fixed != null;
  const amountValid = hasFixedAmount
    ? true
    : amount === "" ||
      (typeof amount === "number" && amount >= 1 && amount <= 100000);

  const canPay = vpaConfigured && amountValid;

  const upiUri = useMemo(
    () =>
      buildUpiUri({
        vpa,
        payeeName: shop.payment.payeeName,
        amount: typeof amount === "number" ? amount : null,
        note: shop.payment.note,
        reference,
        mc: "5999", // apparel / clothing merchant category
      }),
    [vpa, amount, reference, shop.payment.payeeName, shop.payment.note]
  );

  // On iOS, generic upi:// does not show an app chooser, so hide "Any UPI app"
  const visibleApps = ios ? APPS.filter((a) => a.id !== "any") : APPS;

  const payWith = useCallback(
    async (app: AppId) => {
      if (launching !== null || !canPay) return;

      // Fresh reference for each payment attempt
      const freshRef = makeReference();
      setReference(freshRef);
      setQrError("");
      setStatus("");
      setLaunching(app);

      // Rebuild the URI with the fresh reference for this launch
      const freshUri = buildUpiUri({
        vpa,
        payeeName: shop.payment.payeeName,
        amount: typeof amount === "number" ? amount : null,
        note: shop.payment.note,
        reference: freshRef,
        mc: "5999",
      });

      try {
        const outcome = await launchAppWithFallback(app, freshUri);
        if (outcome === "fallback") {
          setStatus("App not installed — opening the store…");
        } else if (outcome === "cancelled") {
          setStatus("Payment was cancelled.");
        }
      } catch {
        setStatus("Could not open the UPI app. Try the QR code instead.");
      } finally {
        setLaunching(null);
      }
    },
    [launching, canPay, vpa, amount, shop.payment.payeeName, shop.payment.note]
  );

  function openQr() {
    // Fresh reference each time the QR is opened
    setReference(makeReference());
    setQrError("");
    setStatus("");
    setShowQr(true);
  }

  async function downloadQr() {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) {
      setQrError("QR not ready. Please try again.");
      return;
    }

    setDownloading(true);
    setQrError("");

    try {
      // iOS: Web Share API lets the user save to Photos / Files
      if (ios && typeof navigator !== "undefined" && "canShare" in navigator) {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), "image/png")
        );

        if (blob) {
          const file = new File([blob], `${shop.slug}-payment-qr.png`, {
            type: "image/png",
          });

          if (
            navigator.canShare &&
            navigator.canShare({ files: [file] }) &&
            typeof navigator.share === "function"
          ) {
            try {
              await navigator.share({
                files: [file],
                title: "ELEVATE Payment QR",
              });
            } catch (err) {
              // Ignore user-cancelled share sheet
              const name = (err as { name?: string })?.name;
              if (name !== "AbortError") {
                throw err;
              }
            }
            return;
          }
        }
      }

      // Android / desktop / fallback
      const link = document.createElement("a");
      link.download = `${shop.slug}-payment-qr.png`;
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      setQrError(
        "Could not download. Long-press the QR and choose “Save image”."
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <GlassCard>
      <SectionHeader
        eyebrow="Payment"
        title="Pay in seconds"
        hint="Open your UPI app or scan the QR from another phone."
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 7h18M3 12h18M3 17h18"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        }
      />

      {inApp && (
        <div className="mb-4 rounded-xl border border-gold-500/30 bg-gold-500/10 px-3 py-2.5 text-[12px] leading-relaxed text-gold-300">
          You are inside an in-app browser. For payments and downloads, tap the
          menu (⋮ or •••) and choose <b>Open in Chrome / Safari</b>.
        </div>
      )}

      {!vpaConfigured && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2.5 text-[12px] leading-relaxed text-red-200"
        >
          Payment is not configured yet. Update <code>payment.vpa</code> in the
          shop JSON with a real merchant UPI ID.
        </div>
      )}

      {!hasFixedAmount && (
        <div className="mb-4">
          <label
            htmlFor="pay-amount"
            className="mb-1.5 block text-[12px] font-medium text-white/50"
          >
            Amount (₹)
          </label>
          <input
            id="pay-amount"
            type="number"
            inputMode="decimal"
            min={1}
            max={100000}
            value={amount}
            onChange={(e) =>
              setAmount(e.target.value === "" ? "" : Number(e.target.value))
            }
            placeholder="Enter amount"
            className="glass-input text-lg font-semibold"
          />
          {amount === "" ? (
            <p className="mt-1.5 text-[11px] text-white/40">
              Leave this blank to enter the amount in your UPI app.
            </p>
          ) : !amountValid ? (
            <p className="mt-1.5 text-[11px] text-white/40">
              Enter an amount from ₹1 to ₹100,000, or clear the field to enter it in your UPI app.
            </p>
          ) : null}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {visibleApps.map((app) => {
          const isLaunching = launching === app.id;
          return (
            <button
              key={app.id}
              type="button"
              disabled={!canPay || launching !== null}
              onClick={() => payWith(app.id)}
              aria-busy={isLaunching}
              className="glass glass-interactive min-h-[48px] rounded-xl px-3 py-3 text-[13px] font-medium text-white/90 disabled:opacity-45"
            >
              {isLaunching ? "Opening…" : app.label}
            </button>
          );
        })}
      </div>

      {ios && (
        <p className="mt-2.5 text-[11px] leading-relaxed text-white/40">
          On iPhone, use a specific UPI app button above. If it doesn’t open,
          use the QR code or open this page in Safari.
        </p>
      )}

      {status && (
        <p
          role="status"
          aria-live="polite"
          className="mt-2.5 text-[11px] leading-relaxed text-gold-300"
        >
          {status}
        </p>
      )}

      <button
        type="button"
        onClick={openQr}
        disabled={!vpaConfigured}
        className="btn-gold mt-3 disabled:opacity-50"
      >
        Download QR
      </button>

      <p className="mt-3 text-[11px] leading-relaxed text-white/35">
        Payment completes inside your UPI app. ELEVATE does not receive
        automatic confirmation on this page.
      </p>

      {showQr && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Payment QR"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setShowQr(false)}
        >
          <div
            className="glass w-full max-w-xs p-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="eyebrow">Scan to pay</p>

            <div
              ref={qrRef}
              className="mx-auto mt-4 flex w-fit justify-center rounded-2xl bg-white p-3"
            >
              <QRCodeCanvas
                value={upiUri}
                size={220}
                level="H"
                marginSize={2}
              />
            </div>

            <p className="mt-3 text-[12px] text-white/50">
              Verify the payee name before confirming in your UPI app.
            </p>

            {qrError && (
              <p role="alert" className="mt-2 text-[11px] text-red-300">
                {qrError}
              </p>
            )}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setShowQr(false)}
                className="btn-glass flex-1"
              >
                Close
              </button>
              <button
                type="button"
                onClick={downloadQr}
                disabled={downloading}
                className="btn-gold flex-1 disabled:opacity-50"
              >
                {downloading ? "Saving…" : "Download"}
              </button>
            </div>

            {ios && (
              <p className="mt-3 text-[10px] leading-relaxed text-white/35">
                On iPhone, use the share sheet to save to Photos or Files.
              </p>
            )}
          </div>
        </div>
      )}
    </GlassCard>
  );
}