import { requirePermission } from "@/lib/auth/session";
import { ProductForm } from "@/components/admin/commerce-forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Nouveau produit" };
export const instant = false; // session-bound back-office page

export default async function NewProductPage() {
  await requirePermission("shop.manage");
  return (
    <>
      <PageHeader back={{ href: "/admin/produits", label: "Produits" }} title="Nouveau produit" />
      <ProductForm />
    </>
  );
}
