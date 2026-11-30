import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, HandCoins, MessagesSquare, PackageCheck, Store } from "lucide-react";
import { shopCategories } from "@/content/shop";
import { getShopProducts } from "@/lib/data/public";
import { Breadcrumbs } from "@/components/site/page-hero";
import { CtaBand } from "@/components/site/cta-band";
import { Catalogue, CatalogueFallback } from "@/components/shop/catalogue";
import { ProductCard } from "@/components/shop/product-card";
import { Photo } from "@/components/ui/photo";
import { Eyebrow } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Boutique",
  description: "Peintures et décoration, matériels de construction et matériels d’impression : commandez en ligne, retrait ou livraison.",
  alternates: { canonical: "/boutique" },
};

const promises = [
  { icon: Store, title: "Retrait ou livraison", text: "Choisissez à la commande ; zone et frais de livraison confirmés par notre équipe." },
  { icon: HandCoins, title: "Paiement à la réception", text: "Vous payez au retrait ou à la livraison, après confirmation de la disponibilité." },
  { icon: MessagesSquare, title: "Conseil de professionnels", text: "Quantités, teintes, références : nous vous aidons à choisir." },
  { icon: PackageCheck, title: "Grandes quantités", text: "Pour un chantier ou un atelier, demandez un devis groupé." },
];

export default async function BoutiquePage() {
  const products = await getShopProducts();
  const demo = products.some((p) => p.demo);
  const featured = products.filter((p) => p.featured).slice(0, 4);

  return (
    <>
      {/* ---------------------------------------------------------- hero */}
      <section className="relative overflow-hidden bg-linen">
        <div className="container-archi pb-16 pt-10 md:pb-20 md:pt-12">
          <Breadcrumbs items={[{ href: "/boutique", label: "Boutique" }]} />
          <div className="mt-10 grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Eyebrow index="03">La boutique</Eyebrow>
              <h1 className="mt-6 text-display">
                Bâtir, peindre, <em className="font-normal italic text-forest">imprimer.</em>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-soft">
                Peintures, outillage de chantier et fournitures d’impression, choisis par des gens de métier. Commandez en ligne, puis
                retirez ou faites-vous livrer.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href="#catalogue" className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-ink px-7 text-paper transition-colors hover:bg-forest-deep">
                  Voir le catalogue
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
                <Link href="/devis?pole=commerce-general" className="inline-flex min-h-14 items-center rounded-full border border-ink/20 px-7 font-medium hover:border-ink">
                  Devis grandes quantités
                </Link>
              </div>
            </div>
            {/* bento of the three universes */}
            <div className="grid grid-cols-2 grid-rows-2 gap-3 sm:gap-4 lg:col-span-6 lg:h-[34rem]">
              {shopCategories.map((c, i) => (
                <Link
                  key={c.slug}
                  href={`/boutique?categorie=${c.slug}#catalogue`}
                  className={i === 0 ? "group relative row-span-2 min-h-72 overflow-hidden rounded-[1.75rem]" : "group relative min-h-40 overflow-hidden rounded-[1.75rem]"}
                >
                  <Photo name={c.image} tag={false} className="absolute inset-0" imgClassName="tile-img" sizes="(min-width: 1024px) 25vw, 50vw" priority={i === 0} />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-paper sm:p-5">
                    <span>
                      <span className="block font-display text-xl leading-tight sm:text-2xl">{c.title}</span>
                      {i === 0 ? <span className="mt-1 hidden text-sm text-paper/80 sm:block">{c.blurb}</span> : null}
                    </span>
                    <span className="glass flex size-10 shrink-0 items-center justify-center rounded-full transition-transform group-hover:-translate-y-0.5">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {demo ? (
        <div className="bg-sun/90">
          <p className="container-archi py-3 text-center text-[0.85rem] text-ink">
            <strong className="font-semibold">Catalogue de démonstration</strong> — produits, prix et disponibilités fictifs, pour présenter la
            boutique. Le catalogue réel sera publié depuis le back-office.
          </p>
        </div>
      ) : null}

      {/* ---------------------------------------------------------- promises */}
      <section aria-label="Nos engagements" className="border-b border-ink/8 bg-paper">
        <ul className="container-archi grid gap-px py-2 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 px-2 py-6 lg:px-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-forest/8 text-forest">
                <Icon className="size-5" strokeWidth={1.75} />
              </span>
              <span>
                <span className="block font-medium">{title}</span>
                <span className="mt-1 block text-[0.85rem] leading-relaxed text-ink-soft">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------------------------------------------------- featured */}
      {featured.length ? (
        <section aria-labelledby="featured-title" className="bg-paper pt-20 md:pt-28">
          <div className="container-archi">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Eyebrow>Sélection</Eyebrow>
                <h2 id="featured-title" className="mt-4 text-title">
                  Nos coups de cœur
                </h2>
              </div>
              <p className="max-w-md text-ink-soft">Les essentiels que l’on recommande le plus souvent pour démarrer un chantier ou un atelier.</p>
            </div>
            <ul className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((p) => (
                <li key={p.slug}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------- catalogue */}
      <section id="catalogue" aria-labelledby="catalogue-title" className="bg-paper py-20 md:py-28">
        <div className="container-archi">
          <Eyebrow>Catalogue</Eyebrow>
          <h2 id="catalogue-title" className="mb-10 mt-4 text-title">
            Tous les produits
          </h2>
          <Suspense fallback={<CatalogueFallback />}>
            <Catalogue products={products} />
          </Suspense>
        </div>
      </section>

      <CtaBand
        title="Une liste de matériel ?"
        text="Envoyez-nous votre liste ou votre projet : nous vous répondons avec les références, les quantités et les disponibilités."
        devisHref="/devis?pole=commerce-general"
      />
    </>
  );
}
