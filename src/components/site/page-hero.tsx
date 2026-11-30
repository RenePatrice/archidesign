import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import type { IllustrationKey } from "@/content/poles";
import { site } from "@/content/site";
import { Illustration } from "@/components/illustrations";
import { Eyebrow } from "@/components/ui/section";
import { cn } from "@/lib/utils";

export type Crumb = { href: string; label: string };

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
  return (
    <nav aria-label="Fil d’Ariane" className={cn("text-xs font-semibold", tone === "dark" ? "text-ivoire/60" : "text-encre")}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <li key={c.href} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className={tone === "dark" ? "text-ivoire" : "text-charbon"}>
                  {c.label}
                </span>
              ) : (
                <>
                  <Link href={c.href} className="hover:text-terracotta">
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

export function PageHero({
  eyebrow,
  index,
  title,
  intro,
  crumbs,
  illustration,
  tone = "light",
  children,
}: {
  eyebrow: string;
  index?: string;
  title: ReactNode;
  intro?: ReactNode;
  crumbs: Crumb[];
  illustration?: IllustrationKey;
  tone?: "light" | "dark";
  children?: ReactNode;
}) {
  const dark = tone === "dark";
  return (
    <section
      className={cn(
        "relative overflow-hidden pb-16 pt-10 md:pb-24 md:pt-14",
        dark ? "blueprint-dark bg-charbon text-ivoire" : "blueprint bg-ivoire text-charbon",
      )}
    >
      <div className="container-archi relative">
        <Breadcrumbs items={crumbs} tone={tone} />
        <div className="grid-editorial mt-12 items-end gap-y-10 md:mt-20">
          <div className="col-span-4 md:col-span-8">
            <Eyebrow index={index} className={dark ? "text-sable" : "text-encre"}>
              {eyebrow}
            </Eyebrow>
            <h1 className="mt-6 text-display">{title}</h1>
            {intro ? <p className={cn("mt-8 max-w-2xl text-lg leading-relaxed", dark ? "text-ivoire/80" : "text-charbon-soft")}>{intro}</p> : null}
            {children ? <div className="mt-10">{children}</div> : null}
          </div>
          {illustration ? (
            <div className="col-span-4 hidden md:col-span-4 md:block">
              <Illustration name={illustration} animate className={cn("w-full", dark ? "text-ivoire/70" : "text-charbon/70")} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
