import Link from "next/link";
import { Illustration } from "@/components/illustrations";
import { Logo } from "@/components/layout/logo";
import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="blueprint flex min-h-dvh flex-col bg-ivoire">
      <div className="container-archi py-8">
        <Link href="/" aria-label="Accueil">
          <Logo />
        </Link>
      </div>
      <div className="container-archi grid-editorial flex-1 items-center gap-y-10 pb-20">
        <div className="col-span-4 md:col-span-6">
          <p className="eyebrow text-terracotta">Erreur 404</p>
          <h1 className="mt-6 text-display">Cette page n’est pas sur le plan.</h1>
          <p className="mt-6 max-w-lg text-lg text-charbon-soft">La page demandée n’existe pas ou a été déplacée.</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/">Retour à l’accueil</LinkButton>
            <LinkButton href="/expertises" variant="outline">
              Nos expertises
            </LinkButton>
          </div>
        </div>
        <div className="col-span-4 md:col-span-5 md:col-start-8">
          <Illustration name="plan" animate className="w-full text-charbon/60" />
        </div>
      </div>
    </main>
  );
}
