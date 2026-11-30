import type { Metadata } from "next";
import { OrderConfirmation } from "@/components/shop/checkout";

export const metadata: Metadata = {
  title: "Commande reçue",
  robots: { index: false },
};

export default function ConfirmationPage() {
  return (
    <section className="bg-paper pb-24 pt-12 md:pt-16">
      <div className="container-archi">
        <OrderConfirmation />
      </div>
    </section>
  );
}
