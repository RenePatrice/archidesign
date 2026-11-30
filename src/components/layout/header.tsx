"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { nav, site } from "@/content/site";
import { poles } from "@/content/poles";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { Logo } from "./logo";
import { CartButton } from "@/components/shop/cart-ui";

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
    const onScroll = () => setScrolled(window.scrollY > 40);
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

  // over the home photo the header is transparent with light text
  const overPhoto = pathname === "/" && !scrolled && !open;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,box-shadow,color] duration-500",
        overPhoto ? "bg-transparent text-paper" : "glass-light text-ink shadow-[0_1px_0_rgb(27_36_32/0.06)]",
        open && "bg-forest-deep text-paper",
      )}
    >
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Aller au contenu
      </a>
      <div className="container-archi flex h-20 items-center justify-between gap-6">
        <Link href="/" aria-label={`${site.name} — accueil`} className="relative z-[55]">
          <Logo tone={overPhoto || open ? "light" : "dark"} />
        </Link>

        <nav aria-label="Navigation principale" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {nav.slice(1).map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-full px-4 py-2 text-[0.88rem] font-medium transition-colors",
                      overPhoto ? "hover:bg-paper/15" : "hover:bg-ink/5",
                      active && (overPhoto ? "bg-paper/15" : "bg-forest/10 text-forest"),
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="relative z-[55] flex items-center gap-1.5 sm:gap-2">
          {open ? null : <CartButton light={overPhoto} />}
          <Link href="/devis" className={buttonClass("accent", "sm", open ? "hidden" : "px-4 sm:px-5")}>
            <span className="sm:hidden">Devis</span>
            <span className="hidden sm:inline">Demander un devis</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            className={cn("inline-flex size-11 items-center justify-center rounded-full xl:hidden", overPhoto || open ? "hover:bg-paper/15" : "hover:bg-ink/5")}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {/* mobile / tablet menu */}
      <div id="menu-mobile" hidden={!open} className="fixed inset-0 z-50 overflow-y-auto bg-forest-deep pt-24 text-paper xl:hidden">
        <nav aria-label="Navigation mobile" className="container-archi pb-16">
          <ul>
            {nav.map((item) => (
              <li key={item.href} className="border-b border-paper/10">
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="flex items-center justify-between py-4 font-display text-4xl transition-colors hover:text-sun aria-[current=page]:text-sun"
                >
                  {item.label}
                  <ArrowUpRight aria-hidden className="size-5 opacity-40" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="eyebrow mt-10 text-paper/50">Nos pôles</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {poles.map((p) => (
              <li key={p.slug}>
                <Link href={`/expertises/${p.slug}`} className="text-[0.95rem] text-paper/80 hover:text-sun">
                  {p.number} · {p.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/devis" className={buttonClass("accent", "lg", "mt-10 w-full")}>
            Demander un devis
          </Link>
        </nav>
      </div>
    </header>
  );
}
