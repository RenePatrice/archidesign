import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText, GraduationCap, ShieldCheck, ShoppingCart } from "lucide-react";
import { LoginForm } from "@/components/admin/forms";
import { DEV_ADMIN } from "@/lib/auth/session";
import { hasBackend, isLocalMode } from "@/lib/mode";

export const metadata: Metadata = { title: "Connexion" };

const features = [
  { icon: FileText, text: "Devis et messages" },
  { icon: ShoppingCart, text: "Boutique et commandes" },
  { icon: GraduationCap, text: "Formations et inscriptions" },
];

export default function LoginPage() {
  return (
    <main className="min-vh-100 d-flex p-2 p-lg-3 gap-3">
      <section
        className="login-art d-none d-lg-flex flex-column justify-content-between rounded-4 p-5 text-white"
        style={{ flex: "1 1 55%", "--login-photo": "url(/images/hero.jpg)" } as CSSProperties}
      >
        <Link href="/" className="text-white d-inline-flex align-items-center gap-2 small fw-semibold opacity-75">
          <ArrowLeft size={16} /> Retour au site
        </Link>
        <div style={{ maxWidth: 540 }}>
          <p className="small fw-semibold mb-3" style={{ color: "#e3a23b", letterSpacing: ".12em", textTransform: "uppercase" }}>
            ARCHI-DESIGN GUINÉE · Back-office
          </p>
          <h1 className="display-5 fw-semibold lh-sm mb-4">Toute l’activité, au même endroit.</h1>
          <div className="d-flex flex-wrap gap-2">
            {features.map(({ icon: Icon, text }) => (
              <span key={text} className="d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 small" style={{ background: "rgba(255,255,255,.12)", backdropFilter: "blur(8px)" }}>
                <Icon size={15} /> {text}
              </span>
            ))}
          </div>
        </div>
        <p className="small opacity-50 mb-0">Photo : illustration (domaine public)</p>
      </section>

      <section className="d-flex align-items-center justify-content-center flex-grow-1 p-4" style={{ flexBasis: "45%" }}>
        <div className="w-100" style={{ maxWidth: 380 }}>
          <div className="ad-brand px-0 mb-5">
            <span className="ad-brand-mark">
              <svg viewBox="0 0 40 40" width="20" height="20" fill="none" aria-hidden>
                <path d="M10 36V20a10 10 0 0 1 20 0v16" stroke="currentColor" strokeWidth="3.2" />
                <circle cx="20" cy="20" r="3" fill="#E3A23B" />
              </svg>
            </span>
            <span className="lh-sm">
              ARCHI-DESIGN
              <small>Back-office</small>
            </span>
          </div>
          <h2 className="h3 fw-semibold mb-1">Bon retour 👋</h2>
          <p className="text-muted-2 small mb-4">Identifiez-vous pour accéder à l’administration.</p>
          {!hasBackend ? <div className="alert alert-danger small">Base de données non configurée : renseignez DATABASE_URL (voir README).</div> : null}
          {isLocalMode ? (
            <div className="rounded-3 small p-3 mb-4" style={{ background: "rgba(227,162,59,.12)" }}>
              <strong>Mode local.</strong> Compte par défaut : <code>{DEV_ADMIN.email}</code> / <code>{DEV_ADMIN.password}</code>
            </div>
          ) : null}
          <LoginForm />
          <p className="small text-muted-2 mt-4 mb-0 d-flex align-items-center gap-2">
            <ShieldCheck size={15} /> Accès réservé au personnel habilité. Les actions sensibles sont journalisées.
          </p>
        </div>
      </section>
    </main>
  );
}
