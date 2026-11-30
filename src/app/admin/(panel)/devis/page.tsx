import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { quoteStatuses } from "@/lib/status";
import { getPole } from "@/content/poles";
import { AdminHeader, ConfigNotice, QuoteStatusBadge, Table } from "@/components/admin/ui";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Demandes de devis" };
export const instant = false; // session-bound back-office page

const PAGE_SIZE = 50;

export default async function DevisListPage({ searchParams }: PageProps<"/admin/devis">) {
  await requirePermission("quotes.view");
  const sp = await searchParams;
  const statut = typeof sp.statut === "string" && quoteStatuses.some((s) => s.value === sp.statut) ? sp.statut : null;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";

  const result = await repo.listQuotes({ status: statut, q, limit: PAGE_SIZE }).catch(() => null);
  const data = result?.rows;
  const count = result?.count;

  return (
    <>
      <AdminHeader title="Demandes de devis" description={`${count ?? 0} demande(s)${statut ? "" : " hors archives"}.`} />
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Filtrer par statut" className="flex flex-wrap gap-2">
          {[{ value: null, label: "Actives" }, ...quoteStatuses].map((s) => (
            <Link
              key={s.value ?? "all"}
              href={s.value ? `/admin/devis?statut=${s.value}` : "/admin/devis"}
              aria-current={statut === s.value ? "page" : undefined}
              className={cn(
                "border px-3 py-1.5 text-xs font-semibold",
                statut === s.value ? "border-charbon bg-charbon text-ivoire" : "border-charbon/15 bg-blanc hover:border-charbon",
              )}
            >
              {s.label}
            </Link>
          ))}
        </nav>
        <form className="flex gap-2" role="search">
          {statut ? <input type="hidden" name="statut" value={statut} /> : null}
          <label htmlFor="q" className="sr-only">
            Rechercher
          </label>
          <input id="q" name="q" defaultValue={q} placeholder="N°, nom ou e-mail" className="border border-charbon/15 bg-blanc px-3 py-2 text-sm" />
          <button className="bg-charbon px-4 text-xs font-semibold text-ivoire">OK</button>
        </form>
      </div>
      {!result ? (
        <ConfigNotice />
      ) : (
        <Table head={["N° de suivi", "Demandeur", "Pôle", "Statut", "Reçue le"]} empty={!data?.length}>
          {data?.map((r) => (
            <tr key={r.id} className="hover:bg-ivoire/60">
              <td className="px-4 py-3">
                <Link href={`/admin/devis/${r.id}`} className="font-mono text-xs font-semibold underline-offset-4 hover:underline">
                  {r.tracking_number}
                </Link>
              </td>
              <td className="px-4 py-3">
                <span className="font-semibold">{r.full_name}</span>
                <span className="block text-xs text-encre">{r.email}</span>
              </td>
              <td className="px-4 py-3">{getPole(r.pole)?.shortTitle ?? r.pole}</td>
              <td className="px-4 py-3">
                <QuoteStatusBadge status={r.status} />
              </td>
              <td className="px-4 py-3 text-xs text-encre">{formatDateTime(r.created_at)}</td>
            </tr>
          ))}
        </Table>
      )}
    </>
  );
}
