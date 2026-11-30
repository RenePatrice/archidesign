import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Mail, MapPin, MessageCircle, Phone, Store, Truck } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { ORDER_STATUS, PAYMENT_METHODS } from "@/content/shop";
import { OrderStatusForm } from "@/components/admin/commerce-forms";
import { OrderBadge, PageHeader, Pill } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Commande" };
export const instant = false; // session-bound back-office page

const flow = ["en_attente", "confirmee", "payee", "expediee", "livree"] as const;
const gnf = (n: number) => `${n.toLocaleString("fr-FR")} GNF`;

export default async function OrderPage({ params }: PageProps<"/admin/commandes/[id]">) {
  await requirePermission("shop.manage");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const data = await repo.getOrder(id);
  if (!data) notFound();
  const { order, items } = data;
  const step = (flow as readonly string[]).indexOf(order.status);
  const phone = order.phone.replace(/[^\d+]/g, "");

  return (
    <>
      <PageHeader
        back={{ href: "/admin/commandes", label: "Commandes" }}
        title={<span className="font-monospace">{order.order_number}</span>}
        subtitle={
          <span className="d-inline-flex flex-wrap align-items-center gap-2">
            <OrderBadge status={order.status} /> Passée le {formatDateTime(order.created_at)}
            {order.is_demo ? <Pill variant="warning">Commande de démonstration</Pill> : null}
          </span>
        }
      />

      <div className="row g-4">
        <div className="col-xl-8">
          {order.status !== "annulee" ? (
            <div className="card mb-4">
              <div className="card-body">
                <div className="step-track" style={{ "--steps": flow.length } as CSSProperties}>
                  {flow.map((s, i) => (
                    <div key={s} className={`step ${i < step ? "done" : i === step ? "current" : ""}`}>
                      <div className="bar" />
                      <div className={`small mt-2 ${i <= step ? "fw-semibold" : "text-muted-2"}`}>{ORDER_STATUS[s]}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          <div className="card mb-4">
            <div className="card-body">
              <h2 className="card-title-sm mb-3">Articles</h2>
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr className="small text-muted-2">
                      <th className="fw-semibold">Produit</th>
                      <th className="fw-semibold text-end">Prix unitaire</th>
                      <th className="fw-semibold text-center">Qté</th>
                      <th className="fw-semibold text-end">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((it) => (
                      <tr key={it.id}>
                        <td className="fw-medium">{it.title}</td>
                        <td className="text-end text-nowrap">{gnf(it.unit_price)}</td>
                        <td className="text-center">{it.quantity}</td>
                        <td className="text-end text-nowrap fw-semibold">{gnf(it.unit_price * it.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={3} className="text-end border-0 pt-3">
                        Total {order.delivery_mode === "livraison" ? "(hors livraison)" : ""}
                      </td>
                      <td className="text-end border-0 pt-3 h5 mb-0 text-nowrap">{gnf(order.total_gnf)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {order.notes ? (
            <div className="card">
              <div className="card-body">
                <h2 className="card-title-sm mb-2">Précisions du client</h2>
                <p className="mb-0" style={{ whiteSpace: "pre-line" }}>
                  {order.notes}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="col-xl-4">
          <div className="card mb-4">
            <div className="card-body">
              <OrderStatusForm id={order.id} status={order.status} />
            </div>
          </div>
          <div className="card mb-4">
            <div className="card-body">
              <h2 className="card-title-sm mb-3">Client</h2>
              <div className="fw-semibold">{order.full_name}</div>
              <div className="d-grid gap-2 mt-3">
                <a href={`tel:${phone}`} className="btn btn-ghost btn-sm d-flex align-items-center gap-2">
                  <Phone size={15} /> {order.phone}
                </a>
                <a href={`https://wa.me/${phone.replace("+", "")}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm d-flex align-items-center gap-2">
                  <MessageCircle size={15} /> WhatsApp
                </a>
                <a href={`mailto:${order.email}?subject=${encodeURIComponent(`Votre commande ${order.order_number}`)}`} className="btn btn-ghost btn-sm d-flex align-items-center gap-2 text-truncate">
                  <Mail size={15} /> {order.email}
                </a>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-body">
              <h2 className="card-title-sm mb-3">Retrait / livraison</h2>
              <div className="d-flex align-items-center gap-2 fw-medium">
                {order.delivery_mode === "livraison" ? <Truck size={16} /> : <Store size={16} />}
                {order.delivery_mode === "livraison" ? "Livraison" : "Retrait"}
              </div>
              {order.delivery_mode === "livraison" ? (
                <p className="small mt-2 mb-0 d-flex gap-2">
                  <MapPin size={15} className="flex-shrink-0 mt-1" />
                  <span>
                    {order.address}
                    {order.city ? <>, {order.city}</> : null}
                  </span>
                </p>
              ) : null}
              <hr />
              <div className="small text-muted-2">Paiement</div>
              <div className="small fw-medium">{PAYMENT_METHODS[order.payment_method as keyof typeof PAYMENT_METHODS] ?? order.payment_method ?? "—"}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
