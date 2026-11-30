import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { Illustration } from "@/components/illustrations";
import { LoginForm } from "@/components/admin/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { isLocalMode } from "@/lib/mode";
import { localAdmin } from "@/lib/local/auth";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  const local = isLocalMode ? localAdmin() : null;
  const defaultPassword = !process.env.LOCAL_ADMIN_PASSWORD;
  return (
    <main className="grid min-h-dvh md:grid-cols-2">
      <div className="blueprint-dark hidden flex-col justify-between bg-charbon p-12 text-ivoire md:flex">
        <Link href="/" aria-label="Retour au site">
          <Logo tone="light" />
        </Link>
        <div>
          <Illustration name="axonometric" animate className="mb-10 w-full max-w-md text-ivoire/70" />
          <p className="max-w-md font-display text-4xl leading-tight">Back-office : demandes de devis, messages et contenus du site.</p>
        </div>
        <p className="text-xs text-ivoire/50">Accès réservé au personnel habilité. Les connexions sont journalisées.</p>
      </div>
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-sm">
          <div className="md:hidden">
            <Logo />
          </div>
          <h1 className="mt-10 text-4xl md:mt-0">Connexion</h1>
          {local ? (
            <div role="note" className="mt-6 border-l-2 border-olive bg-olive/10 px-4 py-3 text-sm leading-relaxed">
              <p className="font-semibold">Mode local (développement)</p>
              <p className="mt-1">
                Données enregistrées dans <code>.local-data/</code>. Identifiant : <code>{local.email}</code>
                {defaultPassword ? (
                  <>
                    {" "}
                    · mot de passe : <code>{local.password}</code>
                  </>
                ) : (
                  " · mot de passe défini dans .env.local"
                )}
              </p>
            </div>
          ) : !isSupabaseConfigured ? (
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
