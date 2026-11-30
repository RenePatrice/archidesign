"use client";

import { useState, useTransition } from "react";
import { CircleAlert, LoaderCircle } from "lucide-react";
import { lookupQuote, type TrackingResult } from "@/lib/actions/public";
import { quoteStatuses } from "@/lib/status";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { cn, formatDate } from "@/lib/utils";

const flow = ["nouveau", "en_cours", "devis_envoye", "accepte"] as const;

export function TrackingForm() {
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const res = await lookupQuote({
        trackingNumber: String(fd.get("trackingNumber") ?? ""),
        email: String(fd.get("email") ?? ""),
      });
      if (res.ok) setResult(res.data);
      else {
        setResult(null);
        setError(res.fieldErrors ? Object.values(res.fieldErrors).flat().filter(Boolean)[0] ?? res.error : res.error);
      }
    });
  };

  const currentIndex = result ? flow.indexOf(result.status as (typeof flow)[number]) : -1;

  return (
    <div>
      <form onSubmit={onSubmit} className="grid gap-8 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <div>
          <Label htmlFor="t-number" required>
            Numéro de suivi
          </Label>
          <Input id="t-number" name="trackingNumber" placeholder="AD-2026-XXXXXX" autoCapitalize="characters" required className="uppercase" />
        </div>
        <div>
          <Label htmlFor="t-email" required>
            E-mail utilisé pour la demande
          </Label>
          <Input id="t-email" name="email" type="email" autoComplete="email" required />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
          Rechercher
        </Button>
      </form>

      <div aria-live="polite" className="mt-12">
        {error ? (
          <p role="alert" className="flex gap-2 border-l-2 border-terracotta-deep bg-terracotta/10 px-4 py-3 text-sm font-medium text-terracotta-deep">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        ) : null}
        {result ? (
          <div className="bg-ivoire-deep p-6 md:p-10">
            <p className="eyebrow text-encre">Demande {result.trackingNumber}</p>
            <p className="mt-3 font-display text-4xl">{result.statusLabel}</p>
            <p className="mt-2 text-sm text-charbon-soft">
              {result.pole} · reçue le {formatDate(result.createdAt)} · mise à jour le {formatDate(result.updatedAt)}
            </p>
            {currentIndex >= 0 ? (
              <ol className="mt-10 grid gap-3 sm:grid-cols-4">
                {flow.map((s, i) => (
                  <li key={s}>
                    <span className={cn("block h-1", i <= currentIndex ? "bg-terracotta" : "bg-charbon/15")} />
                    <span className={cn("mt-3 block text-xs font-bold uppercase tracking-[0.12em]", i <= currentIndex ? "text-charbon" : "text-encre/60")}>
                      {quoteStatuses.find((q) => q.value === s)?.label}
                    </span>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
