import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small label above titles, optionally numbered. */
export function Eyebrow({ index, children, className }: { index?: string; children: ReactNode; className?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-3 text-forest", className)}>
      {index ? <span className="font-display text-base tracking-normal normal-case opacity-80">{index}</span> : null}
      {index ? <span aria-hidden className="h-px w-6 bg-current opacity-40" /> : null}
      <span>{children}</span>
    </p>
  );
}

export type SectionTone = "light" | "white" | "sable" | "dark";

export function Section({
  tone = "light",
  className,
  children,
  id,
  labelledBy,
}: {
  tone?: SectionTone;
  className?: string;
  children: ReactNode;
  id?: string;
  labelledBy?: string;
}) {
  const tones = {
    light: "bg-paper text-ink",
    white: "bg-blanc text-ink",
    sable: "bg-linen text-ink",
    dark: "bg-forest-deep text-paper",
  } as const;
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn(tones[tone], "py-24 md:py-32", className)}>
      <div className="container-archi">{children}</div>
    </section>
  );
}

/** Section heading: eyebrow + title on the left, intro and action on the right. */
export function SectionHeader({
  index,
  eyebrow,
  title,
  intro,
  id,
  action,
  className,
}: {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  id?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-14 grid items-end gap-x-10 gap-y-6 md:mb-20 md:grid-cols-12", className)}>
      <div className="md:col-span-7">
        <Eyebrow index={index}>{eyebrow}</Eyebrow>
        <h2 id={id} className="mt-5 text-title">
          {title}
        </h2>
      </div>
      {intro || action ? (
        <div className="md:col-span-5 md:pl-6">
          {intro ? <p className="text-[1.05rem] leading-relaxed opacity-75">{intro}</p> : null}
          {action ? <div className="mt-6">{action}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

export function Badge({ children, tone = "sable", className }: { children: ReactNode; tone?: "sable" | "terracotta" | "olive" | "dark"; className?: string }) {
  const tones = {
    sable: "bg-sand text-ink",
    terracotta: "bg-sun text-ink",
    olive: "bg-forest text-paper",
    dark: "bg-ink text-paper",
  } as const;
  return (
    <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em]", tones[tone], className)}>
      {children}
    </span>
  );
}

/** Visible marker on demo content — never let an example pass for real work. */
export function DemoBadge({ className }: { className?: string }) {
  return (
    <Badge tone="terracotta" className={className}>
      Exemple
    </Badge>
  );
}
