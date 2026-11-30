"use client";

import { useState } from "react";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { productImageSrc, type Product } from "@/content/products";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { cart } from "./cart-store";
import { QtyStepper } from "./cart-ui";

type Item = Pick<Product, "slug" | "title" | "priceGnf" | "unit" | "image" | "imageUrl">;

function toLine(p: Item) {
  return { slug: p.slug, title: p.title, priceGnf: p.priceGnf ?? 0, unit: p.unit, image: productImageSrc(p) };
}

/** Round « + » button on product cards. */
export function QuickAdd({ product }: { product: Item }) {
  const [done, setDone] = useState(false);
  if (product.priceGnf == null) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        cart.add(toLine(product));
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      className={cn(
        "relative z-10 inline-flex size-11 shrink-0 items-center justify-center rounded-full shadow-[0_8px_20px_-8px_rgb(27_36_32/0.5)] transition-[background-color,transform] duration-300 hover:scale-105 active:scale-95",
        done ? "bg-forest text-paper" : "bg-ink text-paper hover:bg-forest",
      )}
      aria-label={`Ajouter ${product.title} au panier`}
    >
      {done ? <Check className="size-5" /> : <Plus className="size-5" />}
    </button>
  );
}

/** Quantity + add button on the product page. */
export function AddToCart({ product }: { product: Item }) {
  const [qty, setQty] = useState(1);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, n))} label="Quantité" />
      <button type="button" onClick={() => cart.add(toLine(product), qty)} className={buttonClass("accent", "lg", "flex-1 whitespace-nowrap px-5 sm:flex-none sm:px-10")}>
        <ShoppingBag className="size-5" />
        Ajouter au panier
      </button>
    </div>
  );
}
