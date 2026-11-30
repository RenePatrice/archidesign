"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatGnf } from "@/content/shop";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { cart, useCart, type CartLine } from "./cart-store";

export function QtyStepper({ value, onChange, size = "md", label }: { value: number; onChange: (n: number) => void; size?: "sm" | "md"; label: string }) {
  const btn = cn("inline-flex items-center justify-center rounded-full transition-colors hover:bg-ink/8 disabled:opacity-30", size === "sm" ? "size-8" : "size-10");
  return (
    <div className="inline-flex items-center rounded-full border border-ink/12 bg-blanc p-0.5" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} aria-label="Retirer un">
        <Minus className="size-3.5" />
      </button>
      <span className={cn("min-w-8 text-center font-medium tabular-nums", size === "sm" ? "text-sm" : "text-base")} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= 99} aria-label="Ajouter un">
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function CartThumb({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  return (
    <div className={cn("relative shrink-0 overflow-hidden rounded-2xl bg-linen", className)}>
      {src ? <Image src={src} alt={alt} fill sizes="96px" className="object-cover" /> : <div className="photo-placeholder absolute inset-0" />}
    </div>
  );
}

export function CartLineRow({ line, compact }: { line: CartLine; compact?: boolean }) {
  return (
    <li className="flex gap-4 py-5">
      <CartThumb src={line.image} alt="" className={compact ? "size-20" : "size-24"} />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/boutique/${line.slug}`} className="line-clamp-2 font-medium leading-snug hover:text-forest">
              {line.title}
            </Link>
            <p className="mt-0.5 text-[0.8rem] text-ink-soft">
              {formatGnf(line.priceGnf)}
              {line.unit ? ` · ${line.unit}` : ""}
            </p>
          </div>
          <button type="button" onClick={() => cart.remove(line.slug)} className="rounded-full p-2 text-ink/40 transition-colors hover:bg-ink/5 hover:text-[#b5483a]" aria-label={`Retirer ${line.title}`}>
            <Trash2 className="size-4" />
          </button>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <QtyStepper size="sm" value={line.qty} onChange={(n) => cart.setQty(line.slug, n)} label={`Quantité de ${line.title}`} />
          <span className="font-display text-lg tabular-nums">{formatGnf(line.priceGnf * line.qty)}</span>
        </div>
      </div>
    </li>
  );
}

export function EmptyCart({ onBrowse }: { onBrowse?: () => void }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex size-20 items-center justify-center rounded-full bg-linen text-forest">
        <ShoppingBag className="size-8" strokeWidth={1.5} />
      </span>
      <p className="mt-6 font-display text-2xl">Votre panier est vide</p>
      <p className="mt-2 max-w-xs text-sm text-ink-soft">Peintures, outillage, fournitures d’impression : faites votre sélection.</p>
      <Link href="/boutique" onClick={onBrowse} className={buttonClass("primary", "md", "mt-8")}>
        Découvrir la boutique
      </Link>
    </div>
  );
}

/** Header button with item count. */
export function CartButton({ light }: { light?: boolean }) {
  const { count } = useCart();
  return (
    <button
      type="button"
      onClick={() => cart.open()}
      className={cn("relative inline-flex size-11 items-center justify-center rounded-full transition-colors", light ? "hover:bg-paper/15" : "hover:bg-ink/5")}
      aria-label={count ? `Panier, ${count} article${count > 1 ? "s" : ""}` : "Panier"}
    >
      <ShoppingBag className="size-[1.35rem]" strokeWidth={1.75} />
      {count ? (
        <span className="absolute right-0.5 top-0.5 flex min-w-5 items-center justify-center rounded-full bg-sun px-1 text-[0.65rem] font-bold leading-5 text-ink tabular-nums">
          {count}
        </span>
      ) : null}
    </button>
  );
}

/** Slide-over cart. */
export function CartDrawer() {
  const { lines, open, subtotal, count } = useCart();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cart.close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={cn("fixed inset-0 z-[70]", open ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!open}>
      <div onClick={() => cart.close()} className={cn("absolute inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity duration-500", open ? "opacity-100" : "opacity-0")} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Panier"
        tabIndex={-1}
        inert={!open}
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-[-30px_0_80px_-30px_rgb(27_36_32/0.4)] outline-none transition-[transform,visibility] duration-500 ease-[var(--ease-archi)] sm:inset-y-3 sm:right-3 sm:rounded-[1.75rem]",
          open ? "translate-x-0" : "invisible translate-x-[calc(100%+6rem)]",
        )}
      >
        <div className="flex items-center justify-between border-b border-ink/8 px-6 py-5">
          <div>
            <p className="font-display text-2xl">Votre panier</p>
            <p className="text-[0.8rem] text-ink-soft">{count ? `${count} article${count > 1 ? "s" : ""}` : "Aucun article"}</p>
          </div>
          <button type="button" onClick={() => cart.close()} className="inline-flex size-10 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Fermer le panier">
            <X className="size-5" />
          </button>
        </div>
        {lines.length ? (
          <>
            <ul className="flex-1 divide-y divide-ink/8 overflow-y-auto px-6">
              {lines.map((l) => (
                <CartLineRow key={l.slug} line={l} compact />
              ))}
            </ul>
            <div className="border-t border-ink/8 bg-linen/60 px-6 py-5 sm:rounded-b-[1.75rem]">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-ink-soft">Sous-total</span>
                <span className="font-display text-2xl tabular-nums">{formatGnf(subtotal)}</span>
              </div>
              <p className="mt-1 text-[0.75rem] text-ink-soft">Livraison et disponibilité confirmées par notre équipe.</p>
              <div className="mt-5 grid gap-2.5">
                <Link href="/commande" onClick={() => cart.close()} className={buttonClass("accent", "lg", "w-full")}>
                  Passer commande
                </Link>
                <Link href="/panier" onClick={() => cart.close()} className={buttonClass("outline", "md", "w-full")}>
                  Voir le panier
                </Link>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <EmptyCart onBrowse={() => cart.close()} />
          </div>
        )}
      </div>
    </div>
  );
}
