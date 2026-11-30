import { cn } from "@/lib/utils";

/** Monogram: a square plan pierced by an arch — threshold between idea and built work. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden className={cn("size-9 shrink-0", className)}>
      <rect x="1.5" y="1.5" width="37" height="37" stroke="currentColor" strokeWidth="2" />
      <path d="M11 38.5V21a9 9 0 0 1 18 0v17.5" stroke="currentColor" strokeWidth="2" />
      <path d="M1.5 12.5h9" stroke="#A85F42" strokeWidth="2" />
      <circle cx="20" cy="21" r="2" fill="#A85F42" />
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-3", tone === "light" ? "text-ivoire" : "text-charbon", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.35rem] tracking-tight">Archi—Design</span>
        <span className="mt-1 text-[0.6rem] font-bold uppercase tracking-[0.42em] opacity-70">Guinée</span>
      </span>
    </span>
  );
}
