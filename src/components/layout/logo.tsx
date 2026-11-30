import { cn } from "@/lib/utils";

/** Monogram: an arched doorway in a softened square — the threshold of a home. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden className={cn("size-9 shrink-0", className)}>
      <rect x="1.5" y="1.5" width="37" height="37" rx="10" stroke="currentColor" strokeWidth="2" />
      <path d="M12 38.5V21.5a8 8 0 0 1 16 0v17" stroke="currentColor" strokeWidth="2" />
      <circle cx="20" cy="21.5" r="2.4" fill="#E3A23B" />
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-3", tone === "light" ? "text-paper" : "text-ink", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.55rem] font-semibold tracking-tight">Archi-Design</span>
        <span className="mt-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.46em] opacity-70">Guinée</span>
      </span>
    </span>
  );
}
