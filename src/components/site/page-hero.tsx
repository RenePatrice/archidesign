import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import type { IllustrationKey } from "@/content/poles";
import { site } from "@/content/site";
import { Illustration } from "@/components/illustrations";
import { Eyebrow } from "@/components/ui/section";
import { cn, pad2 } from "@/lib/utils";

export type Crumb = { href: string; label: string };
export type HeroTone = "light" | "sable" | "dark" | "olive" | "terracotta";

/** Colour universes (cahier des charges §6). Dark tones keep ≥ 4.5:1 contrast for ivory text. */
const tones: Record<HeroTone, { section: string; grid: string; muted: string; eyebrow: string; art: string; rule: string; accent: string; dark: boolean }> = {
  light: { section: "bg-ivoire text-charbon", grid: "blueprint", muted: "text-charbon-soft", eyebrow: "text-encre", art: "text-charbon/75", rule: "border-charbon/15", accent: "text-terracotta", dark: false },
  sable: { section: "bg-ivoire-deep text-charbon", grid: "blueprint", muted: "text-charbon-soft", eyebrow: "text-encre", art: "text-charbon/75", rule: "border-charbon/15", accent: "text-terracotta-deep", dark: false },
  dark: { section: "bg-charbon text-ivoire", grid: "blueprint-dark", muted: "text-ivoire/75", eyebrow: "text-sable", art: "text-ivoire/80", rule: "border-ivoire/15", accent: "text-terracotta-light", dark: true },
  olive: { section: "bg-olive-deep text-ivoire", grid: "blueprint-dark", muted: "text-ivoire/80", eyebrow: "text-sable", art: "text-ivoire/85", rule: "border-ivoire/20", accent: "text-sable", dark: true },
  terracotta: { section: "bg-terracotta-deep text-ivoire", grid: "blueprint-dark", muted: "text-ivoire/85", eyebrow: "text-sable", art: "text-ivoire/85", rule: "border-ivoire/20", accent: "text-sable", dark: true },
};

export function heroIsDark(tone: HeroTone) {
  return tones[tone].dark;
}

export function Breadcrumbs({ items, tone = "light" }: { items: Crumb[]; tone?: "light" | "dark" }) {
  const all = [{ href: "/", label: "Accueil" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      item: new URL(c.href, site.url).toString(),
    })),
  };
  const dark = tone === "dark";
  return (
    <nav aria-label="Fil d’Ariane" className={cn("text-xs font-semibold", dark ? "text-ivoire/65" : "text-encre")}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <li key={c.href} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className={dark ? "text-ivoire" : "text-charbon"}>
                  {c.label}
                </span>
              ) : (
                <>
                  <Link href={c.href} className={dark ? "hover:text-sable" : "hover:text-terracotta"}>
                    {c.label}
                  </Link>
                  <ChevronRight aria-hidden className="size-3 opacity-60" />
                </>
              )}
            </li>
          );
        })}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </nav>
  );
}

export type StripItem = { label: string; href?: string };

const stripCols: Record<number, string> = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4", 5: "md:grid-cols-5", 6: "md:grid-cols-6" };

export function PageHero({
  eyebrow,
  index,
  title,
  intro,
  crumbs,
  illustration,
  caption,
  tone = "light",
  strip,
  stripLabel,
  children,
}: {
  eyebrow: string;
  /** pôle number, shown in the eyebrow and as a large outlined figure */
  index?: string;
  title: ReactNode;
  intro?: ReactNode;
  crumbs: Crumb[];
  illustration?: IllustrationKey;
  /** blueprint caption under the drawing, e.g. "PL. 01 — Axonométrie" */
  caption?: string;
  tone?: HeroTone;
  /** numbered index along the bottom edge (links or plain items) */
  strip?: StripItem[];
  stripLabel?: string;
  children?: ReactNode;
}) {
  const t = tones[tone];
  return (
    <section className={cn("relative overflow-hidden", t.section)}>
      <div aria-hidden className={cn("absolute inset-0", t.grid)} />
      {index ? (
        <span aria-hidden className="hero-outline pointer-events-none absolute -right-6 -top-10 select-none font-display text-[clamp(12rem,8rem+18vw,30rem)] leading-none md:-right-10">
          {index}
        </span>
      ) : null}

      <div className="container-archi relative pb-14 pt-10 md:pb-20 md:pt-14">
        <Breadcrumbs items={crumbs} tone={t.dark ? "dark" : "light"} />
        <div className="grid-editorial mt-12 items-end gap-y-12 md:mt-16">
          <div className={cn("col-span-4", illustration ? "md:col-span-7" : "md:col-span-9")}>
            <Eyebrow index={index} className={t.eyebrow}>
              {eyebrow}
            </Eyebrow>
            <h1 className="mt-6 text-display">{title}</h1>
            {intro ? <p className={cn("mt-8 max-w-2xl text-lg leading-relaxed", t.muted)}>{intro}</p> : null}
            {children ? <div className="mt-10">{children}</div> : null}
          </div>
          {illustration ? (
            <figure className="col-span-4 hidden md:col-span-5 md:block">
              <Illustration name={illustration} animate className={cn("w-full", t.art)} />
              {caption ? (
                <figcaption className={cn("mt-3 flex items-center justify-between border-t pt-3 text-[0.65rem] font-bold uppercase tracking-[0.22em]", t.rule, t.eyebrow)}>
                  <span>{caption}</span>
                  {index ? <span aria-hidden>{index}</span> : null}
                </figcaption>
              ) : null}
            </figure>
          ) : null}
        </div>
      </div>

      {strip?.length ? (
        <nav aria-label={stripLabel ?? "Sommaire"} className={cn("relative border-t", t.rule)}>
          <ul className={cn("container-archi grid grid-cols-2", stripCols[Math.min(strip.length, 6)])}>
            {strip.map((item, i) => {
              const body = (
                <>
                  <span>
                    <span className={cn("block font-display text-lg", t.accent)}>{pad2(i + 1)}</span>
                    <span className="mt-1 block text-sm font-semibold leading-snug">{item.label}</span>
                  </span>
                  {item.href ? <ArrowUpRight aria-hidden className="mt-1 size-4 shrink-0 opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" /> : null}
                </>
              );
              const cls = cn("group flex h-full items-start justify-between gap-3 py-5 pr-4 md:border-l md:px-5 md:first:border-l-0 md:first:pl-0", t.rule);
              return (
                <li key={item.label} className={strip.length % 2 && i === strip.length - 1 ? "col-span-2 md:col-span-1" : undefined}>
                  {item.href ? (
                    <Link href={item.href} className={cn(cls, t.dark ? "hover:text-sable" : "hover:text-terracotta-deep")}>
                      {body}
                    </Link>
                  ) : (
                    <div className={cls}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </section>
  );
}
