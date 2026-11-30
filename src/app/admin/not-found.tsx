import Link from "next/link";

export default function AdminNotFound() {
  return (
    <main className="min-vh-100 d-grid" style={{ placeItems: "center" }}>
      <div className="text-center p-4">
        <p className="text-eyebrow">Erreur 404</p>
        <h1 className="h3">Élément introuvable</h1>
        <p className="text-body-secondary">Il a peut-être été supprimé.</p>
        <Link href="/admin" className="btn btn-primary">
          Retour au tableau de bord
        </Link>
      </div>
    </main>
  );
}
