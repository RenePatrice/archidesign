"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { nav, site } from "@/content/site";
import { poles } from "@/content/poles";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { Logo } from "./logo";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // close the mobile menu on navigation (state derived during render)
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,box-shadow,border-color] duration-500",
        scrolled || open ? "border-b border-charbon/10 bg-ivoire/95 backdrop-blur-md" : "border-b border-transparent bg-ivoire",
      )}
    >
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-charbon focus:px-4 focus:py-2 focus:text-ivoire"
      >
        Aller au contenu
      </a>
      <div className="container-archi flex h-20 items-center justify-between gap-6">
        <Link href="/" aria-label={`${site.name} — accueil`} className="relative z-[55]">
          <Logo tone={open ? "light" : "dark"} />
        </Link>

        <nav aria-label="Navigation principale" className="hidden xl:block">
          <ul className="flex items-center gap-7">
            {nav.slice(1).map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative py-2 text-[0.85rem] font-semibold tracking-wide transition-colors hover:text-terracotta",
                      "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-terracotta after:transition-transform after:duration-500",
                      active ? "text-charbon after:scale-x-100" : "text-charbon/75 after:scale-x-0",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="relative z-[55] flex items-center gap-3">
          <Link href="/devis" className={buttonClass("primary", "sm", open ? "hidden" : "px-3 sm:px-4")}>
            <span className="sm:hidden">Devis</span>
            <span className="hidden sm:inline">Demander un devis</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            className={cn(
              "inline-flex size-12 items-center justify-center xl:hidden",
              open ? "text-ivoire" : "text-charbon",
            )}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {/* mobile / tablet overlay */}
      <div
        id="menu-mobile"
        hidden={!open}
        className="blueprint-dark fixed inset-0 z-50 overflow-y-auto bg-charbon pt-24 text-ivoire xl:hidden"
      >
        <nav aria-label="Navigation mobile" className="container-archi pb-16">
          <ul className="border-t border-ivoire/15">
            {nav.map((item, i) => (
              <li key={item.href} className="border-b border-ivoire/15">
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="flex items-baseline gap-4 py-4 font-display text-3xl transition-colors hover:text-terracotta-light aria-[current=page]:text-terracotta-light"
                >
                  <span className="font-sans text-xs font-bold tracking-[0.2em] text-ivoire/40">{String(i + 1).padStart(2, "0")}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="eyebrow mt-10 text-ivoire/50">Nos pôles</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {poles.map((p) => (
              <li key={p.slug}>
                <Link href={`/expertises/${p.slug}`} className="text-sm text-ivoire/80 hover:text-terracotta-light">
                  {p.number} — {p.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/devis" className={buttonClass("primary", "lg", "mt-10 w-full")}>
            Demander un devis
          </Link>
        </nav>
      </div>
    </header>
  );
}
