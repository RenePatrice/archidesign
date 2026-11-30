import Link from "next/link";

export default function Forbidden() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center bg-ivoire px-6 text-center">
      <p className="eyebrow text-terracotta">Accès refusé</p>
      <h1 className="mt-4 text-title">Votre rôle ne permet pas d’accéder à cette page.</h1>
      <Link href="/admin" className="mt-8 underline underline-offset-4">
        Retour au tableau de bord
      </Link>
    </main>
  );
}
