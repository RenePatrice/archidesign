import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { LoginForm } from "@/components/admin/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh md:grid-cols-2">
      <div className="blueprint-dark hidden flex-col justify-between bg-charbon p-12 text-ivoire md:flex">
        <Link href="/" aria-label="Retour au site">
          <Logo tone="light" />
        </Link>
        <p className="max-w-md font-display text-4xl leading-tight">
          Back-office : demandes de devis, messages et contenus du site.
        </p>
        <p className="text-xs text-ivoire/50">Accès réservé au personnel habilité. Les connexions sont journalisées.</p>
      </div>
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-sm">
          <div className="md:hidden">
            <Logo />
          </div>
          <h1 className="mt-10 text-4xl md:mt-0">Connexion</h1>
          {!isSupabaseConfigured ? (
            <p role="alert" className="mt-6 border-l-2 border-terracotta bg-terracotta/10 px-4 py-3 text-sm">
              Supabase n’est pas encore configuré : renseignez les variables d’environnement (voir README).
            </p>
          ) : null}
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
