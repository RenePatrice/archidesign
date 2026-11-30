import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import type { IllustrationKey } from "@/content/poles";
import type { ImageKey } from "@/content/imagery";
import { site } from "@/content/site";
import { Illustration } from "@/components/illustrations";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/utils";

export type Crumb = { href: string; label: string };
export type HeroTone = "light" | "linen" | "forest" | "ocean" | "ink";
type LegacyTone = "sable" | "olive" | "dark" | "terracotta";

const legacy: Record<LegacyTone, HeroTone> = { sable: "linen", olive: "forest", dark: "ink", terracotta: "ocean" };

const tones: Record<HeroTone, { section: string; muted: string; eyebrow: string; art: string; chip: string; dark: boolean }> = {
  light: { section: "bg-paper text-ink", muted: "text-ink-soft", eyebrow: "text-forest", art: "text-ink/70", chip: "border-ink/12 bg-blanc/70 hover:border-forest hover:text-forest", dark: false },
  linen: { section: "bg-linen text-ink", muted: "text-ink-soft", eyebrow: "text-forest", art: "text-ink/70", chip: "border-ink/12 bg-paper/80 hover:border-forest hover:text-forest", dark: false },
  forest: { section: "bg-forest-deep text-paper", muted: "text-paper/75", eyebrow: "text-sun", art: "text-paper/75", chip: "border-paper/20 bg-paper/5 hover:border-sun hover:text-sun", dark: true },
  ocean: { section: "bg-ocean text-paper", muted: "text-paper/80", eyebrow: "text-sun", art: "text-paper/80", chip: "border-paper/25 bg-paper/5 hover:border-sun hover:text-sun", dark: true },
  ink: { section: "bg-ink text-paper", muted: "text-paper/75", eyebrow: "text-sun", art: "text-paper/75", chip: "border-paper/20 bg-paper/5 hover:border-sun hover:text-sun", dark: true },
};

const resolve = (tone: HeroTone | LegacyTone) => tones[tone in legacy ? legacy[tone as LegacyTone] : (tone as HeroTone)];

export function heroIsDark(tone: HeroTone | LegacyTone) {
  return resolve(tone).dark;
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
    <nav aria-label="Fil d’Ariane" className={cn("text-[0.8rem]", dark ? "text-paper/65" : "text-ink-soft")}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <li key={c.href} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className={cn("font-medium", dark ? "text-paper" : "text-ink")}>
                  {c.label}
                </span>
              ) : (
                <>
                  <Link href={c.href} className={dark ? "hover:text-sun" : "hover:text-forest"}>
                    {c.label}
                  </Link>
                  <ChevronRight aria-hidden className="size-3 opacity-50" />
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

export function PageHero({
  eyebrow,
  index,
  title,
  intro,
  crumbs,
  illustration,
  photo,
  caption,
  tone = "light",
  strip,
  stripLabel,
  children,
}: {
  eyebrow: string;
  /** pôle number, shown with the eyebrow */
  index?: string;
  title: ReactNode;
  intro?: ReactNode;
  crumbs: Crumb[];
  /** line drawing, used when there is no photo */
  illustration?: IllustrationKey;
  photo?: ImageKey;
  /** caption on the frosted chip over the photo */
  caption?: string;
  tone?: HeroTone | LegacyTone;
  /** quick links under the hero */
  strip?: StripItem[];
  stripLabel?: string;
  children?: ReactNode;
}) {
  const t = resolve(tone);
  const visual = photo || illustration;
  return (
    <section className={cn("relative overflow-hidden", t.section)}>
      <div className="container-archi relative pb-16 pt-10 md:pb-24 md:pt-12">
        <Breadcrumbs items={crumbs} tone={t.dark ? "dark" : "light"} />
        <div className={cn("mt-10 grid items-center gap-x-14 gap-y-12 md:mt-14", visual && "lg:grid-cols-12")}>
          <div className={cn(visual ? "lg:col-span-7" : "max-w-4xl")}>
            <p className={cn("eyebrow flex items-center gap-3", t.eyebrow)}>
              {index ? <span className="font-display text-lg tracking-normal">{index}</span> : null}
              {index ? <span aria-hidden className="h-px w-6 bg-current opacity-50" /> : null}
              {eyebrow}
            </p>
            <h1 className="mt-6 text-display">{title}</h1>
            {intro ? <p className={cn("mt-8 max-w-2xl text-lg leading-relaxed md:text-xl", t.muted)}>{intro}</p> : null}
            {children ? <div className="mt-10 flex flex-wrap gap-3">{children}</div> : null}
          </div>
          {visual ? (
            <figure className="relative lg:col-span-5">
              {photo ? (
                <Photo
                  name={photo}
                  priority
                  className="aspect-[5/4] rounded-[2rem] shadow-[0_40px_80px_-40px_rgb(27_36_32/0.55)] lg:aspect-[4/5]"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                />
              ) : (
                <div className={cn("flex aspect-[4/3] items-center justify-center rounded-[2rem]", t.dark ? "bg-paper/5" : "bg-blanc/60")}>
                  <Illustration name={illustration!} animate className={cn("w-4/5", t.art)} />
                </div>
              )}
              {caption ? (
                <figcaption className="glass-light absolute bottom-4 left-4 rounded-full px-4 py-2 text-[0.75rem] font-medium text-ink shadow-lg">{caption}</figcaption>
              ) : null}
            </figure>
          ) : null}
        </div>
      </div>

      {strip?.length ? (
        <nav aria-label={stripLabel ?? "Sommaire"} className="relative pb-12 md:pb-16">
          <div className="container-archi">
            {stripLabel ? <p className={cn("eyebrow mb-4", t.muted)}>{stripLabel}</p> : null}
            <ul className="flex flex-wrap gap-2.5">
              {strip.map((item, i) => {
                const inner = (
                  <>
                    <span className="font-display text-base opacity-60">{String(i + 1).padStart(2, "0")}</span>
                    {item.label}
                  </>
                );
                const cls = cn("group inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[0.88rem] font-medium transition-colors", t.chip);
                return (
                  <li key={item.label}>
                    {item.href ? (
                      <Link href={item.href} className={cls}>
                        {inner}
                        <ArrowUpRight aria-hidden className="size-3.5 opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </Link>
                    ) : (
                      <span className={cls}>{inner}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
      ) : null}
    </section>
  );
}
