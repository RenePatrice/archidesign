import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Check, HandCoins, MessagesSquare, Store } from "lucide-react";
import { demoProducts } from "@/content/products";
import { categoryTitle, formatGnf } from "@/content/shop";
import { getShopProduct, getShopProducts } from "@/lib/data/public";
import { Breadcrumbs } from "@/components/site/page-hero";
import { AddToCart } from "@/components/shop/add-to-cart";
import { ProductCard, ProductPicture, StockPill } from "@/components/shop/product-card";
import { ProductGallery } from "@/components/shop/product-gallery";
import { buttonClass } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/section";

type Props = PageProps<"/boutique/[slug]">;

export async function generateStaticParams() {
  const products = await getShopProducts();
  return (products.length ? products : demoProducts).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getShopProduct(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.tagline || p.description.slice(0, 160),
    alternates: { canonical: `/boutique/${p.slug}` },
    robots: p.demo ? { index: false } : undefined,
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[80vh] bg-paper" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const product = await getShopProduct(slug);
  if (!product) notFound();
  const all = await getShopProducts();
  const related = all.filter((p) => p.slug !== product.slug && p.category === product.category).slice(0, 4);
  const more = related.length < 4 ? all.filter((p) => p.slug !== product.slug && p.category !== product.category).slice(0, 4 - related.length) : [];

  return (
    <>
      <article className="bg-paper">
        <div className="container-archi pb-20 pt-10 md:pt-12">
          <Breadcrumbs
            items={[
              { href: "/boutique", label: "Boutique" },
              { href: `/boutique?categorie=${product.category}#catalogue`, label: categoryTitle(product.category) },
              { href: `/boutique/${product.slug}`, label: product.title },
            ]}
          />

          <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              {product.gallery.length > 1 ? (
                <ProductGallery title={product.title} images={product.gallery} />
              ) : (
                <ProductPicture product={product} priority sizes="(min-width: 1024px) 55vw, 100vw" className="aspect-square rounded-[2rem] md:aspect-[5/4]" />
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/boutique?categorie=${product.category}#catalogue`} className="eyebrow text-forest hover:underline">
                    {categoryTitle(product.category)}
                  </Link>
                  {product.demo ? <span className="rounded-full bg-sun px-2.5 py-0.5 text-[0.68rem] font-semibold">Produit de démonstration</span> : null}
                </div>
                <h1 className="mt-4 text-[clamp(2.2rem,1.6rem+2.4vw,3.6rem)] leading-[1.02]">{product.title}</h1>
                {product.tagline ? <p className="mt-4 text-lg leading-relaxed text-ink-soft">{product.tagline}</p> : null}

                <div className="mt-8 rounded-[1.75rem] bg-blanc p-6 shadow-[0_1px_2px_rgb(27_36_32/0.04),0_30px_60px_-40px_rgb(27_36_32/0.35)] md:p-7">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <p>
                      {product.priceGnf != null ? (
                        <>
                          <span className="font-display text-4xl tabular-nums">{formatGnf(product.priceGnf)}</span>
                          {product.unit ? <span className="mt-1 block text-sm text-ink-soft">{product.unit}</span> : null}
                        </>
                      ) : (
                        <>
                          <span className="font-display text-3xl">Prix sur demande</span>
                          {product.unit ? <span className="mt-1 block text-sm text-ink-soft">Vendu au {product.unit.replace(/^le /, "")}</span> : null}
                        </>
                      )}
                    </p>
                    <StockPill product={product} />
                  </div>
                  <div className="mt-6">
                    {product.priceGnf != null ? (
                      <AddToCart product={product} />
                    ) : (
                      <Link href={`/devis?pole=commerce-general&service=${product.category}`} className={buttonClass("accent", "lg", "w-full")}>
                        Demander un prix
                      </Link>
                    )}
                  </div>
                  <ul className="mt-6 space-y-3 border-t border-ink/8 pt-6 text-[0.88rem]">
                    <li className="flex gap-3">
                      <Store className="size-5 shrink-0 text-forest" strokeWidth={1.75} />
                      <span>Retrait ou livraison au choix — frais de livraison confirmés avec vous.</span>
                    </li>
                    <li className="flex gap-3">
                      <HandCoins className="size-5 shrink-0 text-forest" strokeWidth={1.75} />
                      <span>Paiement à la réception, après confirmation de la disponibilité.</span>
                    </li>
                    <li className="flex gap-3">
                      <MessagesSquare className="size-5 shrink-0 text-forest" strokeWidth={1.75} />
                      <span>
                        Une question, une grande quantité ?{" "}
                        <Link href="/devis?pole=commerce-general" className="font-medium text-forest underline decoration-forest/30 underline-offset-4">
                          Demandez un devis
                        </Link>
                        .
                      </span>
                    </li>
                  </ul>
                </div>

                {product.highlights.length ? (
                  <div className="mt-10">
                    <p className="eyebrow text-ink-soft">Points clés</p>
                    <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {product.highlights.map((h) => (
                        <li key={h} className="flex gap-2.5 text-[0.95rem]">
                          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-sage/35 text-forest">
                            <Check className="size-3" strokeWidth={3} />
                          </span>
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {product.description ? (
                  <div className="mt-10">
                    <p className="eyebrow text-ink-soft">Description</p>
                    <p className="mt-4 whitespace-pre-line leading-relaxed text-ink-soft">{product.description}</p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </article>

      {related.length + more.length ? (
        <section aria-labelledby="related-title" className="bg-linen py-20 md:py-24">
          <div className="container-archi">
            <Eyebrow>À découvrir aussi</Eyebrow>
            <h2 id="related-title" className="mt-4 text-[clamp(2rem,1.5rem+2vw,3rem)]">
              Vous aimerez aussi
            </h2>
            <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {[...related, ...more].map((p) => (
                <li key={p.slug}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
