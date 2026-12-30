"use client";

import { useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { SectionHeader } from "@/components/SectionHeader";

export function LeadFormCard({ source = "qr-hub" }: { source?: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim() || phone.trim().length < 10) {
      setError("Please enter your name and a valid phone number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/review/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          whatsapp: sameAsPhone ? phone.trim() : whatsapp.trim(),
          source,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const detail = data.debug ? ` (${data.debug})` : "";
        throw new Error(`${data.error ?? "Failed"}${detail}`);
      }
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <GlassCard>
        <div className="py-4 text-center">
          <p className="text-2xl">✓</p>
          <h3 className="mt-2 text-[17px] font-semibold text-white">
            Thank you, {name.split(" ")[0]}!
          </h3>
          <p className="mt-1 text-[13px] text-white/55">
            We have your details. We will reach out on WhatsApp.
          </p>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard>
      <SectionHeader
        eyebrow="Stay Connected"
        title="Share your number"
        hint="We will send new arrivals and offers on WhatsApp. No spam."
      />

      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-white/50">
            Your name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rahul Sharma"
            autoComplete="name"
            className="glass-input"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[12px] font-medium text-white/50">
            Phone number
          </label>
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (sameAsPhone) setWhatsapp(e.target.value);
            }}
            placeholder="10-digit mobile number"
            autoComplete="tel"
            className="glass-input"
            required
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 py-1">
          <input
            type="checkbox"
            checked={sameAsPhone}
            onChange={(e) => {
              setSameAsPhone(e.target.checked);
              if (e.target.checked) setWhatsapp(phone);
            }}
            className="h-4 w-4 accent-gold-500"
          />
          <span className="text-[13px] text-white/70">
            WhatsApp number is the same as my phone number
          </span>
        </label>

        {!sameAsPhone && (
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-white/50">
              WhatsApp number
            </label>
            <input
              type="tel"
              inputMode="numeric"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="10-digit WhatsApp number"
              className="glass-input"
              required
            />
          </div>
        )}

        {error && <p className="text-[12px] text-red-300">{error}</p>}

        <button type="submit" disabled={loading} className="btn-gold">
          {loading ? "Saving…" : "Save my details"}
        </button>

        <p className="text-[11px] leading-relaxed text-white/35">
          By submitting, you agree to receive WhatsApp updates from ELEVATE
          Mens Wear. You can reply STOP anytime.
        </p>
      </form>
    </GlassCard>
  );
}