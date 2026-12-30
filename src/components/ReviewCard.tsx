"use client";

import { useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { SectionHeader } from "@/components/SectionHeader";
import { StarRating } from "@/components/StarRating";
import type { ShopConfig } from "@/types/shop";

const TAGS = [
  "Friendly staff",
  "Helpful staff",
  "Good quality",
  "Great fit",
  "Premium feel",
  "Stylish designs",
  "Latest trends",
  "Wide variety",
  "Good collection",
  "Fair price",
  "Value for money",
  "Great offers",
  "Perfect stitching",
  "Comfortable fabric",
  "Clean shop",
  "Well-organized",
  "Fast service",
  "Quick billing",
  "Great ambiance",
  "Worth every rupee",
];

export function ReviewCard({ shop }: { shop: ShopConfig }) {
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [drafts, setDrafts] = useState<string[]>([]);
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  function toggleTag(tag: string) {
    setTags((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : [...prev, tag].slice(0, 8)
    );
  }

  async function generate() {
    if (rating === 0) {
      setError("Select a star rating first.");
      return;
    }
    setError("");
    setLoading(true);
    setDrafts([]);
    setCopied(false);

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: shop.slug, rating, tags, notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setDrafts(data.drafts ?? []);
      setSelected(0);
    } catch {
      setError("Could not generate drafts. You can still write your own review.");
    } finally {
      setLoading(false);
    }
  }

  async function copyDraft() {
    const text = drafts[selected] ?? "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      const el = document.getElementById(
        "review-draft"
      ) as HTMLTextAreaElement | null;
      if (el) {
        el.select();
        document.execCommand("copy");
        setCopied(true);
      }
    }
  }

  return (
    <GlassCard>
      <SectionHeader
        eyebrow="Google Review"
        title="Share your experience"
        hint="AI helps you draft it — you edit and post it yourself."
        icon={
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7L12 3z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        }
      />

      <div className="mb-4">
        <p className="mb-2 text-[12px] font-medium text-white/50">
          Your rating
        </p>
        <StarRating value={rating} onChange={setRating} />
      </div>

      <div className="mb-4">
        <p className="mb-2 text-[12px] font-medium text-white/50">
          What stood out?
        </p>
        <div className="flex flex-wrap gap-2">
          {TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              data-active={tags.includes(tag)}
              onClick={() => toggleTag(tag)}
              className="chip"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value.slice(0, 400))}
        placeholder="Optional: add a few words about your visit"
        rows={3}
        className="glass-input resize-none"
      />

      {error && <p className="mt-2 text-[12px] text-red-300">{error}</p>}

      <button
        type="button"
        onClick={generate}
        disabled={loading}
        className="btn-gold mt-4"
      >
        {loading ? "Generating drafts…" : "Generate my review drafts"}
      </button>

      {drafts.length > 0 && (
        <div className="mt-5 space-y-3">
          <p className="text-[13px] font-medium text-white/70">
            Pick a draft, edit it, then copy and paste into Google.
          </p>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {drafts.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setSelected(i);
                  setCopied(false);
                }}
                className="chip shrink-0"
                data-active={selected === i}
              >
                Draft {i + 1}
              </button>
            ))}
          </div>

          <textarea
            id="review-draft"
            value={drafts[selected]}
            onChange={(e) => {
              const next = [...drafts];
              next[selected] = e.target.value;
              setDrafts(next);
            }}
            rows={5}
            className="glass-input resize-none"
          />

          <div className="flex gap-2">
            <button type="button" onClick={copyDraft} className="btn-glass flex-1">
              {copied ? "Copied ✓" : "Copy review"}
            </button>
            <a
              href={shop.google.reviewUrl}
              className="btn-gold flex-1"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Google
            </a>
          </div>

          <p className="text-[11px] leading-relaxed text-white/40">
            Paste the copied text into the Google review box, choose your stars,
            and post.
          </p>
        </div>
      )}

      <a
        href={shop.google.reviewUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 block text-center text-[13px] font-medium text-gold-300 underline underline-offset-4"
      >
        Or open Google Review directly
      </a>
    </GlassCard>
  );
}