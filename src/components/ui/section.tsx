import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** "01 — Expertises" style label. */
export function Eyebrow({ index, children, className }: { index?: string; children: ReactNode; className?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-3", className)}>
      {index ? <span className="text-terracotta">{index}</span> : null}
      {index ? <span aria-hidden className="h-px w-8 bg-current opacity-40" /> : null}
      <span>{children}</span>
    </p>
  );
}

export function Section({
  tone = "light",
  className,
  children,
  id,
  labelledBy,
}: {
  tone?: "light" | "dark" | "sable" | "white";
  className?: string;
  children: ReactNode;
  id?: string;
  labelledBy?: string;
}) {
  const tones = {
    light: "bg-ivoire text-charbon",
    white: "bg-blanc text-charbon",
    sable: "bg-ivoire-deep text-charbon",
    dark: "bg-charbon text-ivoire",
  } as const;
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn(tones[tone], "py-20 md:py-28 lg:py-32", className)}>
      <div className="container-archi">{children}</div>
    </section>
  );
}

/** Asymmetric section heading: eyebrow + title on the left, intro on the right. */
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
    <div className={cn("grid-editorial mb-14 items-end gap-y-6 md:mb-20", className)}>
      <div className="col-span-4 md:col-span-7">
        <Eyebrow index={index}>{eyebrow}</Eyebrow>
        <h2 id={id} className="mt-6 text-title">
          {title}
        </h2>
      </div>
      {intro || action ? (
        <div className="col-span-4 md:col-span-4 md:col-start-9">
          {intro ? <p className="text-base leading-relaxed opacity-80">{intro}</p> : null}
          {action ? <div className="mt-6">{action}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

export function Badge({ children, tone = "sable", className }: { children: ReactNode; tone?: "sable" | "terracotta" | "olive" | "dark"; className?: string }) {
  const tones = {
    sable: "bg-sable/60 text-charbon",
    terracotta: "bg-terracotta text-ivoire",
    olive: "bg-olive text-ivoire",
    dark: "bg-charbon text-ivoire",
  } as const;
  return (
    <span className={cn("inline-flex items-center px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em]", tones[tone], className)}>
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
