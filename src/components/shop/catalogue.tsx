"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Product } from "@/content/products";
import { shopCategories } from "@/content/shop";
import { cn, COMBINING_MARKS } from "@/lib/utils";
import { ProductCard } from "./product-card";

const SORTS = {
  pertinence: "Pertinence",
  "prix-asc": "Prix croissant",
  "prix-desc": "Prix décroissant",
  nom: "Nom (A → Z)",
} as const;
type Sort = keyof typeof SORTS;

const fold = (s: string) => s.normalize("NFD").replace(COMBINING_MARKS, "").toLowerCase();

/** Catalogue with search, category chips, stock filter and sorting (all client-side). */
export function Catalogue({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const initial = params.get("categorie");
  const [category, setCategory] = useState<string>(shopCategories.some((c) => c.slug === initial) ? initial! : "all");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [sort, setSort] = useState<Sort>("pertinence");
  const [inStockOnly, setInStockOnly] = useState(false);

  const visible = useMemo(() => {
    const q = fold(query.trim());
    const list = products.filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (!inStockOnly || p.inStock === true) &&
        (!q || fold(`${p.title} ${p.tagline} ${p.description}`).includes(q)),
    );
    const price = (p: Product, dir: 1 | -1) => (p.priceGnf == null ? Number.POSITIVE_INFINITY : dir * p.priceGnf);
    if (sort === "prix-asc") list.sort((a, b) => price(a, 1) - price(b, 1));
    if (sort === "prix-desc") list.sort((a, b) => price(a, -1) - price(b, -1));
    if (sort === "nom") list.sort((a, b) => a.title.localeCompare(b.title, "fr"));
    return list;
  }, [products, category, query, sort, inStockOnly]);

  const counts = useMemo(() => Object.fromEntries(shopCategories.map((c) => [c.slug, products.filter((p) => p.category === c.slug).length])), [products]);
  const filtered = category !== "all" || query || inStockOnly;

  return (
    <div>
      {/* toolbar */}
      <div className="sticky top-20 z-30 -mx-2 rounded-[1.75rem] px-2 py-3 md:static md:mx-0 md:px-0 md:py-0">
        <div className="glass-light flex flex-col gap-3 rounded-[1.5rem] p-3 shadow-[0_12px_30px_-20px_rgb(27_36_32/0.35)] md:bg-blanc md:p-4 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Rechercher un produit</span>
            <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Peinture, perceuse, encre…"
              className="h-12 w-full rounded-full border border-ink/10 bg-paper pl-11 pr-4 text-[0.95rem] placeholder:text-ink/35 focus:border-forest focus:shadow-[0_0_0_4px_rgb(31_74_58/0.12)] focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full border border-ink/10 bg-paper px-4 text-[0.85rem] font-medium">
              <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="size-4 accent-[#1f4a3a]" />
              En stock
            </label>
            <label className="relative inline-flex h-12 items-center rounded-full border border-ink/10 bg-paper pl-4 pr-2 text-[0.85rem]">
              <SlidersHorizontal aria-hidden className="mr-2 size-4 text-ink/50" />
              <span className="sr-only">Trier par</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-full cursor-pointer appearance-none bg-transparent pr-6 font-medium focus:outline-none">
                {Object.entries(SORTS).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      <div role="group" aria-label="Catégories" className="mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {[{ slug: "all", title: "Tout le catalogue" }, ...shopCategories].map((c) => {
          const active = category === c.slug;
          const n = c.slug === "all" ? products.length : counts[c.slug];
          return (
            <button
              key={c.slug}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(c.slug)}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[0.88rem] font-medium transition-colors",
                active ? "border-ink bg-ink text-paper" : "border-ink/12 bg-blanc hover:border-ink/40",
              )}
            >
              {c.title}
              <span className={cn("rounded-full px-1.5 text-[0.7rem] tabular-nums", active ? "bg-paper/15" : "bg-ink/6 text-ink-soft")}>{n}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-between gap-4 text-sm text-ink-soft">
        <p aria-live="polite">
          <strong className="font-semibold text-ink">{visible.length}</strong> produit{visible.length > 1 ? "s" : ""}
        </p>
        {filtered ? (
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setQuery("");
              setInStockOnly(false);
            }}
            className="inline-flex items-center gap-1.5 font-medium text-forest hover:underline"
          >
            <X className="size-3.5" /> Réinitialiser
          </button>
        ) : null}
      </div>

      {visible.length ? (
        <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p, i) => (
            <li key={p.slug}>
              <ProductCard product={p} priority={i < 4} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-[1.75rem] bg-linen px-6 py-16 text-center">
          <p className="font-display text-2xl">Aucun produit ne correspond.</p>
          <p className="mt-2 text-ink-soft">Essayez un autre mot, ou demandez-nous directement : nous trouvons la bonne référence.</p>
        </div>
      )}
    </div>
  );
}

export function CatalogueFallback() {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <li key={i}>
          <div className="aspect-[4/5] animate-pulse rounded-[1.5rem] bg-linen" />
          <div className="mt-4 h-4 w-1/3 rounded bg-linen" />
          <div className="mt-3 h-6 w-3/4 rounded bg-linen" />
        </li>
      ))}
    </ul>
  );
}
