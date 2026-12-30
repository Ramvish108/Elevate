import "server-only";

type DraftInput = {
  rating: number;
  tags: string[];
  notes: string;
  businessName: string;
};

export function buildReviewPrompt(input: DraftInput, seed: string): string {
  const tags = input.tags.length ? input.tags.join(", ") : "none";
  const notes = input.notes.trim() || "none";

  return `You are ghost-writing a Google review ON BEHALF OF a real customer who has already visited the store and will edit your draft before posting it. Their review must sound like a real human wrote it, not an AI.

Business: ${input.businessName}
Customer rating: ${input.rating} / 5
What stood out to the customer: ${tags}
Customer's own note: ${notes}
Random seed (use this to vary phrasing): ${seed}

Write THREE drafts, each from a DIFFERENT persona:

DRAFT 1 — Short & casual (25-40 words)
- Sounds like a WhatsApp message, not a formal review.
- Uses contractions ("didn't", "it's", "I've").
- One or two simple sentences. No exclamation marks.

DRAFT 2 — Detailed & balanced (55-80 words)
- Sounds like a thoughtful middle-aged customer.
- Mentions one specific thing from the customer's tags or note.
- Uses natural, slightly imperfect grammar (e.g. "the fit was good, though I wish they had more colours").
- No "highly recommend" or "I recently had the pleasure".

DRAFT 3 — Enthusiastic but brief (20-30 words)
- Sounds like a younger customer.
- Natural excitement, but NOT over-the-top ("amazing", "best ever", "10/10" are banned).
- One or two short sentences.

STRICT RULES:
- Use ONLY the facts the customer provided. Do NOT invent prices, staff names, discounts, or specific items.
- Do NOT mention AI, ChatGPT, or that this is a draft.
- Do NOT include a star rating or "★★★★★" inside the text.
- Do NOT use these AI-typical phrases: "I recently had the pleasure", "nestled in", "boasts", "unparalleled", "a must-visit", "highly recommend", "truly exceptional", "impeccable", "gem of a place".
- Each draft must be clearly different in tone and structure — not paraphrases of each other.
- Match the rating: a 3-star draft should be balanced, a 1-star draft should be calm and factual, a 5-star draft should be positive but not hyperbolic.
- Return valid JSON only: { "drafts": ["...", "...", "..."] }`;
}

export function templateDrafts(input: DraftInput): string[] {
  const tagText = input.tags.slice(0, 2).join(" and ") || "the service";
  const noteText = input.notes.trim();

  const openers = [
    "Visited",
    "Checked out",
    "Stopped by",
    "Went to",
    "Dropped in at",
  ];
  const opener = openers[Math.floor(Math.random() * openers.length)];

  return [
    `${opener} ${input.businessName} last week. ${tagText} was good, overall ${input.rating} stars from me.${noteText ? ` ${noteText}` : ""}`.slice(0, 400),
    `Gave ${input.businessName} a try and I'd say it's a solid ${input.rating}/5. ${tagText} stood out.${noteText ? ` ${noteText}` : ""} Worth checking out if you're nearby.`.slice(0, 400),
    `Quick review for ${input.businessName} — ${input.rating} stars. Really liked ${tagText}.${noteText ? ` ${noteText}` : ""}`.slice(0, 400),
  ];
}