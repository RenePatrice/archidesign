"use client";

import { useActionState } from "react";
import { updateQuote, type FormState } from "@/lib/actions/admin";
import { quoteStatuses } from "@/lib/status";
import { Button } from "@/components/ui/button";
import { submitNoReset } from "./submit-no-reset";

export function QuoteUpdateForm({ id, status, internalNotes }: { id: string; status: string; internalNotes: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateQuote, null);
  return (
    <form onSubmit={submitNoReset(action)} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <div>
        <label htmlFor="status" className="text-xs font-bold uppercase tracking-[0.12em] text-encre">
          Statut
        </label>
        <select id="status" name="status" defaultValue={status} className="mt-1 w-full border border-charbon/15 bg-blanc px-3 py-2 text-sm">
          {quoteStatuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="internalNotes" className="text-xs font-bold uppercase tracking-[0.12em] text-encre">
          Notes internes
        </label>
        <textarea id="internalNotes" name="internalNotes" rows={5} defaultValue={internalNotes} className="mt-1 w-full border border-charbon/15 bg-blanc px-3 py-2 text-sm" />
      </div>
      {state?.message ? (
        <p role="status" className={state.ok ? "text-sm text-olive-deep" : "text-sm text-terracotta-deep"}>
          {state.message}
        </p>
      ) : null}
      <Button type="submit" size="sm" disabled={pending} className="w-full">
        Enregistrer
      </Button>
    </form>
  );
}
