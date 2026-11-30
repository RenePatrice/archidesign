import Image from "next/image";
import Link from "next/link";
import { productImageIsIllustration, productImageSrc, type Product } from "@/content/products";
import { formatGnf, shopCategories } from "@/content/shop";
import { cn } from "@/lib/utils";
import { QuickAdd } from "./add-to-cart";

export function StockPill({ product, className }: { product: Pick<Product, "inStock" | "lowStock">; className?: string }) {
  if (product.inStock === null) return null;
  const [label, tone] = !product.inStock
    ? ["Sur commande", "bg-clay/25 text-clay-deep"]
    : product.lowStock
      ? ["Stock limité", "bg-sun/25 text-[#8a5a12]"]
      : ["En stock", "bg-sage/30 text-forest"];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold", tone, className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function ProductPicture({ product, sizes, className, priority }: { product: Product; sizes: string; className?: string; priority?: boolean }) {
  const src = productImageSrc(product);
  return (
    <div className={cn("relative overflow-hidden bg-linen", className)}>
      {src ? (
        <Image src={src} alt={product.title} fill sizes={sizes} priority={priority} className="tile-img object-cover" />
      ) : (
        <div className="photo-placeholder absolute inset-0" />
      )}
      {src && productImageIsIllustration(product) ? (
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/45 px-2 py-0.5 text-[0.55rem] font-medium uppercase tracking-[0.16em] text-paper/90 backdrop-blur-sm">
          Illustration
        </span>
      ) : null}
    </div>
  );
}

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const cat = shopCategories.find((c) => c.slug === product.category);
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative">
        <ProductPicture product={product} priority={priority} sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 100vw" className="aspect-[4/5] rounded-[1.5rem]" />
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.featured ? <span className="rounded-full bg-paper/90 px-2.5 py-1 text-[0.68rem] font-semibold text-ink backdrop-blur">Coup de cœur</span> : null}
          {product.demo ? <span className="rounded-full bg-sun px-2.5 py-1 text-[0.68rem] font-semibold text-ink">Démo</span> : null}
        </div>
        <div className="absolute bottom-3 left-3">
          <QuickAdd product={product} />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-ink-soft">{cat?.short ?? "Produit"}</p>
          <StockPill product={product} />
        </div>
        <h3 className="mt-2 font-display text-[1.35rem] leading-tight">
          <Link href={`/boutique/${product.slug}`} className="after:absolute after:inset-0 hover:text-forest">
            {product.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[0.88rem] leading-relaxed text-ink-soft">{product.tagline}</p>
        <p className="mt-auto pt-4">
          {product.priceGnf != null ? (
            <>
              <span className="font-display text-xl tabular-nums">{formatGnf(product.priceGnf)}</span>
              {product.unit ? <span className="text-[0.8rem] text-ink-soft"> / {product.unit}</span> : null}
            </>
          ) : (
            <span className="font-medium text-forest">Prix sur demande</span>
          )}
        </p>
      </div>
    </article>
  );
}
