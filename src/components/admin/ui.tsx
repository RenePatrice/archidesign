import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { quoteStatusLabel, quoteStatusTone } from "@/lib/status";

export function AdminHeader({ title, description, action, back }: { title: string; description?: string; action?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {back ? (
          <Link href={back.href} className="text-sm text-encre hover:text-terracotta">
            ← {back.label}
          </Link>
        ) : null}
        <h1 className="mt-2 text-4xl">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm text-charbon-soft">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

export function Panel({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("bg-blanc p-6 shadow-[0_1px_0_rgb(36_37_34/0.06)]", className)}>
      {title ? <h2 className="mb-5 font-sans text-xs font-bold uppercase tracking-[0.16em] text-encre">{title}</h2> : null}
      {children}
    </section>
  );
}

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: boolean }) {
  return (
    <div className="overflow-x-auto bg-blanc shadow-[0_1px_0_rgb(36_37_34/0.06)]">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="border-b border-charbon/10 text-[0.7rem] uppercase tracking-[0.14em] text-encre">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-charbon/5">{children}</tbody>
      </table>
      {empty ? <p className="px-4 py-10 text-center text-sm text-encre">Aucun élément.</p> : null}
    </div>
  );
}

const tones = {
  terracotta: "bg-terracotta text-ivoire",
  olive: "bg-olive text-ivoire",
  dark: "bg-charbon text-ivoire",
  sable: "bg-sable text-charbon",
} as const;

export function QuoteStatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex whitespace-nowrap px-2 py-0.5 text-[0.7rem] font-bold", tones[quoteStatusTone(status) as keyof typeof tones])}>
      {quoteStatusLabel(status)}
    </span>
  );
}

export function Pill({ children, tone = "sable" }: { children: ReactNode; tone?: keyof typeof tones }) {
  return <span className={cn("inline-flex whitespace-nowrap px-2 py-0.5 text-[0.7rem] font-bold", tones[tone])}>{children}</span>;
}

export function Stat({ label, value, href, hint, emphasis }: { label: string; value: number | string; href?: string; hint?: string; emphasis?: boolean }) {
  const body = (
    <>
      <p className={cn("text-xs font-bold uppercase tracking-[0.14em]", emphasis ? "text-ivoire/80" : "text-encre")}>{label}</p>
      <p className="mt-3 font-display text-4xl leading-none sm:text-5xl">{value}</p>
      {hint ? <p className={cn("mt-3 text-xs", emphasis ? "text-ivoire/75" : "text-encre")}>{hint}</p> : null}
    </>
  );
  const cls = cn(
    "block p-4 shadow-[0_1px_0_rgb(36_37_34/0.06)] transition-colors sm:p-6",
    emphasis ? "bg-terracotta text-ivoire hover:bg-terracotta-deep" : "bg-blanc hover:bg-ivoire-deep",
  );
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

const pipeTones: Record<string, string> = {
  nouveau: "bg-terracotta",
  en_cours: "bg-olive",
  devis_envoye: "bg-olive-deep",
  accepte: "bg-charbon",
  refuse: "bg-sable-deep",
  archive: "bg-sable",
};

/** Horizontal stacked bar of quote requests by status, with a legend that links to each filter. */
export function Pipeline({ items }: { items: { value: string; label: string; count: number }[] }) {
  const total = items.reduce((n, i) => n + i.count, 0);
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-ivoire-deep" role="img" aria-label={items.map((i) => `${i.label} : ${i.count}`).join(", ")}>
        {total
          ? items
              .filter((i) => i.count)
              .map((i) => <span key={i.value} className={pipeTones[i.value] ?? "bg-sable"} style={{ width: `${(i.count / total) * 100}%` }} />)
          : null}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3 xl:grid-cols-6">
        {items.map((i) => (
          <li key={i.value}>
            <Link href={`/admin/devis?statut=${i.value}`} className="flex items-center gap-2 hover:text-terracotta-deep">
              <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", pipeTones[i.value] ?? "bg-sable")} />
              <span className="flex-1 truncate">{i.label}</span>
              <span className="font-semibold tabular-nums">{i.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center bg-blanc px-6 py-14 text-center shadow-[0_1px_0_rgb(36_37_34/0.06)]">
      <svg viewBox="0 0 64 48" className="h-12 w-16 text-sable-deep" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <rect x="6" y="6" width="52" height="36" />
        <path d="M6 18h52M20 18v24" />
      </svg>
      <p className="mt-4 font-display text-2xl">{title}</p>
      {text ? <p className="mt-2 max-w-md text-sm text-charbon-soft">{text}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function ConfigNotice() {
  return (
    <p role="alert" className="border-l-2 border-terracotta bg-terracotta/10 px-4 py-3 text-sm">
      Impossible de lire les données. Vérifiez la configuration Supabase et que la migration a été appliquée.
    </p>
  );
}
