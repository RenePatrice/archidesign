import type { Metadata } from "next";
import { demoOrdersAllowed } from "@/lib/data/public";
import { Breadcrumbs } from "@/components/site/page-hero";
import { CheckoutForm } from "@/components/shop/checkout";

export const metadata: Metadata = {
  title: "Commande",
  robots: { index: false },
  alternates: { canonical: "/commande" },
};

export default function CommandePage() {
  return (
    <section className="bg-paper pb-24 pt-10 md:pt-12">
      <div className="container-archi">
        <Breadcrumbs
          items={[
            { href: "/boutique", label: "Boutique" },
            { href: "/panier", label: "Panier" },
            { href: "/commande", label: "Commande" },
          ]}
        />
        <CheckoutForm demoOrdersAllowed={demoOrdersAllowed} />
      </div>
    </section>
  );
}
