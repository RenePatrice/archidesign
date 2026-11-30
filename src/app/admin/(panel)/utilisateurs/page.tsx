import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { isLocalMode } from "@/lib/mode";
import { updateUserRole } from "@/lib/actions/admin";
import { appRoles, roleLabels, type AppRole } from "@/lib/auth/permissions";
import { AdminHeader, ConfigNotice, Panel, Table } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Utilisateurs & rôles" };
export const instant = false; // session-bound back-office page

export default async function UsersPage() {
  const session = await requirePermission("users.manage");
  const data = await repo.listProfiles().catch(() => null);

  return (
    <>
      <AdminHeader
        title="Utilisateurs & rôles"
        description={
          isLocalMode
            ? "Mode local : un seul compte, défini dans .env.local (LOCAL_ADMIN_EMAIL, LOCAL_ADMIN_PASSWORD). Changez LOCAL_ADMIN_ROLE pour tester les autres rôles."
            : "Les comptes sont créés dans Supabase (Authentication → Users → Invite). Attribuez ensuite le rôle ici : chaque rôle ne voit que les fonctions nécessaires."
        }
      />
      {!data ? (
        <ConfigNotice />
      ) : (
        <Table head={["Utilisateur", "Rôle", "Créé le"]} empty={!data?.length}>
          {data?.map((u) => (
            <tr key={u.id}>
              <td className="px-4 py-3">
                <span className="font-semibold">{u.full_name ?? "—"}</span>
                <span className="block text-xs text-encre">{u.email}</span>
              </td>
              <td className="px-4 py-3">
                {u.id === session.userId ? (
                  <span className="text-sm">{roleLabels[u.role as AppRole]} (vous)</span>
                ) : (
                  <form action={updateUserRole} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={u.id} />
                    <label htmlFor={`r-${u.id}`} className="sr-only">
                      Rôle
                    </label>
                    <select id={`r-${u.id}`} name="role" defaultValue={u.role} className="border border-charbon/15 bg-blanc px-2 py-1.5 text-xs">
                      {appRoles.map((r) => (
                        <option key={r} value={r}>
                          {roleLabels[r]}
                        </option>
                      ))}
                    </select>
                    <button className="bg-charbon px-3 py-1.5 text-xs font-semibold text-ivoire">Appliquer</button>
                  </form>
                )}
              </td>
              <td className="px-4 py-3 text-xs text-encre">{formatDateTime(u.created_at)}</td>
            </tr>
          ))}
        </Table>
      )}
      <Panel title="Périmètre des rôles" className="mt-8">
        <ul className="grid gap-3 text-sm sm:grid-cols-2">
          <li>
            <strong>Super administrateur</strong> — configuration globale, comptes et rôles, accès complet.
          </li>
          <li>
            <strong>Administrateur</strong> — gestion générale : devis, messages, contenus, journal.
          </li>
          <li>
            <strong>Responsable commercial</strong> — demandes de devis et messages.
          </li>
          <li>
            <strong>Éditeur de contenu</strong> — réalisations, actualités, témoignages et médias.
          </li>
          <li>
            <strong>Responsable formations</strong> — programmes, sessions, apprenants (niveau 2).
          </li>
          <li>
            <strong>Gestionnaire boutique</strong> — produits, stocks, commandes (niveau 2).
          </li>
        </ul>
      </Panel>
    </>
  );
}
