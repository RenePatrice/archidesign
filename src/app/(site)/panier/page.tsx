import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/site/page-hero";
import { CartPageContent } from "@/components/shop/checkout";

export const metadata: Metadata = {
  title: "Panier",
  robots: { index: false },
  alternates: { canonical: "/panier" },
};

export default function PanierPage() {
  return (
    <section className="bg-paper pb-24 pt-10 md:pt-12">
      <div className="container-archi">
        <Breadcrumbs items={[{ href: "/boutique", label: "Boutique" }, { href: "/panier", label: "Panier" }]} />
        <h1 className="mt-10 text-title">Votre panier</h1>
        <CartPageContent />
      </div>
    </section>
  );
}
