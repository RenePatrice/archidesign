import { requirePermission } from "@/lib/auth/session";
import { repo } from "@/lib/repo";
import { CreateUserButton, UsersTable } from "@/components/admin/users";
import { DbNotice, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Utilisateurs" };
export const instant = false; // session-bound back-office page

const scopes = [
  ["Super administrateur", "Configuration globale, comptes et rôles, accès complet."],
  ["Administrateur", "Gestion générale : devis, messages, contenus, journal."],
  ["Responsable commercial", "Demandes de devis et messages."],
  ["Éditeur de contenu", "Réalisations, actualités, témoignages et médias."],
  ["Responsable formations", "Programmes, sessions, apprenants (niveau 2)."],
  ["Gestionnaire boutique", "Produits, stocks, commandes (niveau 2)."],
];

export default async function UsersPage() {
  const session = await requirePermission("users.manage");
  const users = await repo.listUsers().catch(() => null);
  return (
    <>
      <PageHeader title="Utilisateurs" subtitle="Comptes du personnel et rôles. Chaque rôle ne voit que les fonctions nécessaires." actions={<CreateUserButton />} />
      {!users ? (
        <DbNotice />
      ) : (
        <div className="card mb-4">
          <div className="card-body">
            <UsersTable users={users} selfId={session.userId} />
          </div>
        </div>
      )}
      <div className="card">
        <div className="card-body">
          <div className="text-eyebrow mb-3">Périmètre des rôles</div>
          <div className="row g-3 small">
            {scopes.map(([role, text]) => (
              <div key={role} className="col-md-6">
                <strong>{role}</strong> — {text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
