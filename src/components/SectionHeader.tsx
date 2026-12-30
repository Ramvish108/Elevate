import type { ReactNode } from "react";

export function SectionHeader({
  eyebrow,
  title,
  hint,
  icon,
}: {
  eyebrow: string;
  title: string;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0 text-left">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-1 text-[19px] font-semibold leading-tight tracking-tight text-white">
          {title}
        </h2>
        {hint && (
          <p className="mt-1.5 text-[13px] leading-relaxed text-white/60">
            {hint}
          </p>
        )}
      </div>
      {icon && (
        <div className="mt-1 shrink-0 text-gold-300/80" aria-hidden="true">
          {icon}
        </div>
      )}
    </div>
  );
}