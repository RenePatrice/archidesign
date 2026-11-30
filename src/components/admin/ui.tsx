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

export function Stat({ label, value, href }: { label: string; value: number | string; href?: string }) {
  const body = (
    <>
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-encre">{label}</p>
      <p className="mt-3 font-display text-5xl">{value}</p>
    </>
  );
  return href ? (
    <Link href={href} className="block bg-blanc p-6 shadow-[0_1px_0_rgb(36_37_34/0.06)] transition-colors hover:bg-ivoire-deep">
      {body}
    </Link>
  ) : (
    <div className="bg-blanc p-6 shadow-[0_1px_0_rgb(36_37_34/0.06)]">{body}</div>
  );
}

export function ConfigNotice() {
  return (
    <p role="alert" className="border-l-2 border-terracotta bg-terracotta/10 px-4 py-3 text-sm">
      Impossible de lire les données. Vérifiez la configuration Supabase et que la migration a été appliquée.
    </p>
  );
}
