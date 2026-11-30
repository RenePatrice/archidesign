import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/forms";
import { DEV_ADMIN } from "@/lib/auth/session";
import { hasBackend, isLocalMode } from "@/lib/mode";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <main className="container-fluid">
      <div className="row min-vh-100">
        <div className="col-lg-6 login-hero text-white d-none d-lg-flex flex-column justify-content-between p-5">
          <Link href="/" className="text-white text-decoration-none fw-bold" style={{ letterSpacing: ".04em" }}>
            ← ARCHI-DESIGN GUINÉE
          </Link>
          <div style={{ maxWidth: 520 }}>
            <p className="text-uppercase small fw-bold opacity-75 mb-3" style={{ letterSpacing: ".18em" }}>
              Back-office
            </p>
            <h1 className="display-5 fw-semibold lh-sm">Demandes, messages et contenus, au même endroit.</h1>
            <p className="opacity-75 mt-3 mb-0">Accès réservé au personnel habilité. Chaque action sensible est journalisée.</p>
          </div>
          <p className="small opacity-50 mb-0">© ARCHI-DESIGN GUINÉE SARL</p>
        </div>
        <div className="col-lg-6 d-flex align-items-center justify-content-center p-4 p-md-5">
          <div className="w-100" style={{ maxWidth: 400 }}>
            <h2 className="h3 mb-1">Connexion</h2>
            <p className="text-body-secondary small mb-4">Identifiez-vous pour accéder à l’administration.</p>
            {!hasBackend ? (
              <div className="alert alert-danger small">Base de données non configurée : renseignez DATABASE_URL (voir README).</div>
            ) : null}
            {isLocalMode ? (
              <div className="alert alert-light border small">
                <strong>Mode local.</strong> Base embarquée dans <code>.local-data/</code>. Compte par défaut : <code>{DEV_ADMIN.email}</code> /{" "}
                <code>{DEV_ADMIN.password}</code>
              </div>
            ) : null}
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
