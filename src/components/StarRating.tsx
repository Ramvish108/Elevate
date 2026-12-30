"use client";

export function StarRating({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div
      className="flex items-center gap-1.5"
      role="radiogroup"
      aria-label="Star rating"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onClick={() => onChange(n)}
          className={`grid h-11 w-11 place-items-center rounded-full border text-xl leading-none transition active:scale-95 ${
            n <= value
              ? "border-gold-500/50 bg-gold-500/15 text-gold-300"
              : "border-white/10 bg-white/5 text-white/25"
          }`}
        >
          ★
        </button>
      ))}
    </div>
  );
}