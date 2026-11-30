import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, TrendingDown, TrendingUp } from "lucide-react";
import { messageStatusLabel, quoteStatusLabel } from "@/lib/status";
import { ORDER_STATUS } from "@/content/shop";
import { ENROLLMENT_STATUS, SESSION_STATUS } from "@/content/trainings";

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
  accepte: "#2f7a5a",
  refuse: "#b5483a",
  archive: "#9aa49f",
};

const messageVariant: Record<string, string> = { nouveau: "warning", lu: "info", traite: "success", archive: "secondary" };
export const orderVariant: Record<string, string> = { en_attente: "warning", confirmee: "info", payee: "primary", expediee: "primary", livree: "success", annulee: "danger" };
export const enrollmentVariant: Record<string, string> = { preinscrit: "warning", inscrit: "info", en_cours: "primary", termine: "success", annule: "secondary" };
const sessionVariant: Record<string, string> = { planifiee: "secondary", ouverte: "success", complete: "warning", terminee: "secondary", annulee: "danger" };

export function Pill({ variant = "secondary", children }: { variant?: string; children: ReactNode }) {
  return <span className={`pill pill-${variant}`}>{children}</span>;
}

export function QuoteBadge({ status }: { status: string }) {
  return <Pill variant={quoteStatusVariant[status]}>{quoteStatusLabel(status)}</Pill>;
}
export function MessageBadge({ status }: { status: string }) {
  return <Pill variant={messageVariant[status]}>{messageStatusLabel(status)}</Pill>;
}
export function OrderBadge({ status }: { status: string }) {
  return <Pill variant={orderVariant[status]}>{ORDER_STATUS[status as keyof typeof ORDER_STATUS] ?? status}</Pill>;
}
export function EnrollmentBadge({ status }: { status: string }) {
  return <Pill variant={enrollmentVariant[status]}>{ENROLLMENT_STATUS[status as keyof typeof ENROLLMENT_STATUS] ?? status}</Pill>;
}
export function SessionBadge({ status }: { status: string }) {
  return <Pill variant={sessionVariant[status]}>{SESSION_STATUS[status as keyof typeof SESSION_STATUS] ?? status}</Pill>;
}
export function StockBadge({ stock, alert }: { stock: number; alert: number }) {
  if (stock <= 0) return <Pill variant="danger">Rupture</Pill>;
  if (stock <= alert) return <Pill variant="warning">{stock} · stock faible</Pill>;
  return <Pill variant="success">{stock} en stock</Pill>;
}

export function PageHeader({ title, subtitle, back, actions }: { title: ReactNode; subtitle?: ReactNode; back?: { href: string; label: string }; actions?: ReactNode }) {
  return (
    <div className="ad-page-header d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3">
      <div style={{ minWidth: 0 }}>
        {back ? (
          <Link href={back.href} className="ad-back">
            <ChevronLeft size={15} aria-hidden /> {back.label}
          </Link>
        ) : null}
        <h1 className="text-truncate">{title}</h1>
        {subtitle ? <p className="text-muted-2 mb-0 mt-1 small">{subtitle}</p> : null}
      </div>
      {actions ? <div className="d-flex flex-wrap gap-2 flex-shrink-0">{actions}</div> : null}
    </div>
  );
}

/** Tiny SVG trend line (server-rendered, no chart library). */
export function Sparkline({ values, color = "#2f7a5a", className }: { values: number[]; color?: string; className?: string }) {
  if (values.length < 2) return null;
  const w = 120;
  const h = 40;
  const max = Math.max(...values, 1);
  const step = w / (values.length - 1);
  const pts = values.map((v, i) => [i * step, h - 3 - (v / max) * (h - 8)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const id = `sp${Math.abs(values.reduce((a, v, i) => a * 31 + v * (i + 7), 7)) % 1e9}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.22" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${w} ${h} L0 ${h} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.8" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

export function Kpi({
  label,
  value,
  hint,
  icon,
  href,
  accent,
  trend,
  delta,
}: {
  label: string;
  value: number | string;
  hint?: string;
  icon?: ReactNode;
  href?: string;
  accent?: boolean;
  /** weekly values for the sparkline */
  trend?: number[];
  /** change vs previous period */
  delta?: number;
}) {
  const body = (
    <div className={`card kpi h-100 ${accent ? "kpi-accent" : ""}`}>
      <div className="card-body position-relative" style={{ zIndex: 1 }}>
        <div className="d-flex justify-content-between align-items-start gap-3">
          <div className="text-eyebrow">{label}</div>
          {icon ? <div className="kpi-icon">{icon}</div> : null}
        </div>
        <div className="d-flex align-items-baseline gap-2 mt-2">
          <div className="kpi-value">{value}</div>
          {delta != null && delta !== 0 ? (
            <span className={`small fw-semibold d-inline-flex align-items-center gap-1 ${accent ? "text-white" : delta > 0 ? "text-success" : "text-danger"}`}>
              {delta > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {delta > 0 ? `+${delta}` : delta}
            </span>
          ) : null}
        </div>
        {hint ? <div className="kpi-hint mt-1">{hint}</div> : null}
      </div>
      {trend ? <Sparkline values={trend} color={accent ? "#e3a23b" : "#2f7a5a"} className="kpi-spark" /> : null}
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

/** Segmented status filter (links keep the page server-rendered). */
export function StatusTabs({ items, label }: { items: { href: string; label: string; count?: number; current: boolean }[]; label: string }) {
  return (
    <nav className="ad-tabs mb-3" aria-label={label}>
      {items.map((t) => (
        <Link key={t.href} href={t.href} aria-current={t.current ? "page" : undefined}>
          {t.label}
          {t.count != null ? <span className="n">{t.count}</span> : null}
        </Link>
      ))}
    </nav>
  );
}

export function EmptyState({ title, text, action, icon }: { title: string; text?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="card">
      <div className="card-body text-center py-5">
        <div className="mx-auto mb-3 d-grid rounded-4" style={{ width: 56, height: 56, placeItems: "center", background: "var(--ad-accent-soft)", color: "var(--ad-accent)" }}>
          {icon ?? (
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <path d="M3 9h18M8 9v11" />
            </svg>
          )}
        </div>
        <h2 className="h5 mb-1">{title}</h2>
        {text ? (
          <p className="text-muted-2 small mx-auto mb-0" style={{ maxWidth: 460 }}>
            {text}
          </p>
        ) : null}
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

export function formatGnfShort(n: number) {
  if (n >= 1e9) return `${(n / 1e9).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Md GNF`;
  if (n >= 1e6) return `${(n / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} M GNF`;
  return `${n.toLocaleString("fr-FR")} GNF`;
}
