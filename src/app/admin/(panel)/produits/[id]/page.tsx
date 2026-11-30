import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ExternalLink } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { deleteProduct } from "@/lib/actions/admin-commerce";
import { ProductForm } from "@/components/admin/commerce-forms";
import { ConfirmSubmit } from "@/components/admin/buttons";
import { PageHeader, StockBadge } from "@/components/admin/ui";

export const metadata = { title: "Modifier le produit" };
export const instant = false; // session-bound back-office page

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/produits/[id]">) {
  await requirePermission("shop.manage");
  const { id } = await params;
  const created = (await searchParams).created === "1";
  if (!z.uuid().safeParse(id).success) notFound();
  const product = await repo.getProduct(id);
  if (!product) notFound();

  return (
    <>
      <PageHeader
        back={{ href: "/admin/produits", label: "Produits" }}
        title={product.title}
        subtitle={<StockBadge stock={product.stock} alert={product.stock_alert} />}
        actions={
          product.published ? (
            <Link href={`/boutique/${product.slug}`} target="_blank" className="btn btn-ghost btn-sm d-inline-flex align-items-center gap-1">
              Voir dans la boutique <ExternalLink size={14} />
            </Link>
          ) : undefined
        }
      />
      <ProductForm product={product} created={created} />
      <form action={deleteProduct} className="mt-4 pt-4 border-top">
        <input type="hidden" name="id" value={product.id} />
        <ConfirmSubmit message="Supprimer définitivement ce produit ? Les commandes passées gardent leur détail.">Supprimer le produit</ConfirmSubmit>
      </form>
    </>
  );
}
