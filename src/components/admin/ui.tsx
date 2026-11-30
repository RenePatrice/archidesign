import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { messageStatusLabel, quoteStatusLabel } from "@/lib/status";

/** Bootstrap colour for each quote status. */
export const quoteStatusVariant: Record<string, string> = {
  nouveau: "warning",
  en_cours: "info",
  devis_envoye: "primary",
  accepte: "success",
  refuse: "danger",
  archive: "secondary",
};

export const quoteStatusColor: Record<string, string> = {
  nouveau: "#e3a23b",
  en_cours: "#2d5f75",
  devis_envoye: "#1f4a3a",
  accepte: "#3e7c59",
  refuse: "#b5483a",
  archive: "#9aa49f",
};

const messageVariant: Record<string, string> = { nouveau: "warning", lu: "info", traite: "success", archive: "secondary" };

export function QuoteBadge({ status }: { status: string }) {
  const v = quoteStatusVariant[status] ?? "secondary";
  return <span className={`badge status-badge rounded-pill text-bg-${v}`}>{quoteStatusLabel(status)}</span>;
}

export function MessageBadge({ status }: { status: string }) {
  const v = messageVariant[status] ?? "secondary";
  return <span className={`badge status-badge rounded-pill text-bg-${v}`}>{messageStatusLabel(status)}</span>;
}

export function PageHeader({
  title,
  subtitle,
  back,
  actions,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
}) {
  return (
    <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 mb-4">
      <div>
        {back ? (
          <Link href={back.href} className="small text-body-secondary text-decoration-none d-inline-flex align-items-center gap-1 mb-2">
            <ChevronLeft size={16} aria-hidden /> {back.label}
          </Link>
        ) : null}
        <h1 className="h3 mb-1">{title}</h1>
        {subtitle ? <p className="text-body-secondary mb-0 small">{subtitle}</p> : null}
      </div>
      {actions ? <div className="d-flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Kpi({
  label,
  value,
  hint,
  icon,
  href,
  accent,
}: {
  label: string;
  value: number | string;
  hint?: string;
  icon?: ReactNode;
  href?: string;
  accent?: boolean;
}) {
  const body = (
    <div className={`card kpi h-100 ${accent ? "kpi-accent border-0" : ""}`}>
      <div className="card-body d-flex justify-content-between gap-3">
        <div>
          <div className="text-eyebrow mb-2" style={accent ? { color: "rgba(255,255,255,.75)" } : undefined}>
            {label}
          </div>
          <div className="kpi-value">{value}</div>
          {hint ? <div className="small text-body-secondary mt-2">{hint}</div> : null}
        </div>
        {icon ? (
          <div className={`kpi-icon ${accent ? "bg-white bg-opacity-10 text-white" : "bg-primary-subtle text-primary"}`}>{icon}</div>
        ) : null}
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="text-decoration-none text-reset d-block h-100">
      {body}
    </Link>
  ) : (
    body
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="card">
      <div className="card-body text-center py-5">
        <svg viewBox="0 0 64 48" width="64" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-body-tertiary mb-3" aria-hidden>
          <rect x="6" y="6" width="52" height="36" rx="4" />
          <path d="M6 18h52M20 18v24" />
        </svg>
        <h2 className="h5">{title}</h2>
        {text ? <p className="text-body-secondary small mx-auto mb-0" style={{ maxWidth: 460 }}>{text}</p> : null}
        {action ? <div className="mt-3">{action}</div> : null}
      </div>
    </div>
  );
}

export function DbNotice() {
  return (
    <div className="alert alert-danger" role="alert">
      Impossible de lire les données. Vérifiez la variable <code>DATABASE_URL</code> et l’accès à PostgreSQL.
    </div>
  );
}
