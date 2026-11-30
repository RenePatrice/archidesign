import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  variable: "--font-fraunces",
  display: "swap",
});
const text = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "Page introuvable · ARCHI-DESIGN GUINÉE",
  robots: { index: false },
};

/** 404 for URLs that match no route (the app has two root layouts: site and back-office). */
export default function GlobalNotFound() {
  return (
    <html lang="fr" className={`${display.variable} ${text.variable} antialiased`}>
      <body className="min-h-dvh bg-paper text-ink">
        <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-start justify-center px-6 py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-forest">Erreur 404</p>
          <h1 className="mt-6 font-display text-6xl leading-none md:text-8xl">Cette pièce n’existe pas.</h1>
          <p className="mt-6 max-w-lg text-lg text-ink/70">La page demandée a été déplacée ou n’a jamais été construite.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/" className="rounded-full bg-forest px-6 py-3 font-medium text-paper hover:bg-forest-deep">
              Retour à l’accueil
            </Link>
            <Link href="/contact" className="rounded-full border border-ink/20 px-6 py-3 font-medium hover:border-ink">
              Nous contacter
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
