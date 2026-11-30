import Link from "next/link";

export default function AdminForbidden() {
  return (
    <main className="min-vh-100 d-grid" style={{ placeItems: "center" }}>
      <div className="text-center p-4">
        <p className="text-eyebrow">Accès refusé</p>
        <h1 className="h3">Votre rôle ne permet pas d’accéder à cette page.</h1>
        <Link href="/admin" className="btn btn-primary mt-2">
          Retour au tableau de bord
        </Link>
      </div>
    </main>
  );
}
