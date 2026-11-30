"use client";

import { useState, useTransition, type BaseSyntheticEvent } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Check, CircleAlert, LoaderCircle } from "lucide-react";
import { preEnroll } from "@/lib/actions/shop";
import { enrollmentSchema } from "@/lib/validation";
import { buttonClass } from "@/components/ui/button";
import { FieldError, Honeypot, Input, Label, Select, Textarea } from "@/components/ui/field";

type In = z.input<typeof enrollmentSchema>;
type Out = z.output<typeof enrollmentSchema>;

export function EnrollForm({ trainingSlug, trainingTitle, sessions }: { trainingSlug: string; trainingTitle: string; sessions: { id: string; label: string }[] }) {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const { register, handleSubmit, setError, reset, formState } = useForm<In, unknown, Out>({
    resolver: zodResolver(enrollmentSchema),
    mode: "onTouched",
    defaultValues: { trainingSlug, sessionId: "", fullName: "", email: "", phone: "", message: "", consent: false as unknown as true },
  });
  const errors = formState.errors;

  const onSubmit = (values: Out, event?: BaseSyntheticEvent) => {
    setServerError(null);
    const formEl = event?.target as HTMLFormElement | undefined;
    const honeypot = (formEl?.elements.namedItem("company_website") as HTMLInputElement | null)?.value ?? "";
    startTransition(async () => {
      const res = await preEnroll(values, honeypot);
      if (!res.ok) {
        setServerError(res.error);
        for (const [name, msgs] of Object.entries(res.fieldErrors ?? {})) {
          if (msgs?.[0]) setError(name as FieldPath<In>, { message: msgs[0] });
        }
        return;
      }
      reset();
      setSent(true);
    });
  };

  if (sent) {
    return (
      <div role="status" className="rounded-[1.75rem] bg-forest-deep p-8 text-paper md:p-10">
        <span className="flex size-12 items-center justify-center rounded-full bg-sun text-ink">
          <Check aria-hidden className="size-6" />
        </span>
        <p className="mt-6 font-display text-3xl">Préinscription envoyée.</p>
        <p className="mt-3 max-w-lg text-paper/75">
          Merci ! Nous vous recontactons pour vous présenter les dates, le tarif et les modalités de « {trainingTitle} ».
        </p>
        <button type="button" onClick={() => setSent(false)} className={buttonClass("outline-light", "md", "mt-8")}>
          Préinscrire une autre personne
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative space-y-6 rounded-[1.75rem] bg-blanc p-6 shadow-[0_1px_2px_rgb(27_36_32/0.04),0_30px_60px_-40px_rgb(27_36_32/0.35)] md:p-8">
      <Honeypot />
      <input type="hidden" {...register("trainingSlug")} />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <Label htmlFor="e-name" required>
            Nom complet
          </Label>
          <Input id="e-name" autoComplete="name" aria-invalid={!!errors.fullName} aria-describedby="e-name-error" {...register("fullName")} />
          <FieldError id="e-name-error" message={errors.fullName?.message} />
        </div>
        <div>
          <Label htmlFor="e-phone" required>
            Téléphone
          </Label>
          <Input id="e-phone" type="tel" autoComplete="tel" placeholder="+224 6XX XX XX XX" aria-invalid={!!errors.phone} aria-describedby="e-phone-error" {...register("phone")} />
          <FieldError id="e-phone-error" message={errors.phone?.message} />
        </div>
        <div>
          <Label htmlFor="e-email" required>
            E-mail
          </Label>
          <Input id="e-email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby="e-email-error" {...register("email")} />
          <FieldError id="e-email-error" message={errors.email?.message} />
        </div>
        {sessions.length ? (
          <div className="md:col-span-2">
            <Label htmlFor="e-session">Session souhaitée</Label>
            <Select id="e-session" {...register("sessionId")}>
              <option value="">Peu importe / prochaine session</option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>
        ) : null}
        <div className="md:col-span-2">
          <Label htmlFor="e-message">Votre projet, vos questions (facultatif)</Label>
          <Textarea id="e-message" className="min-h-28" placeholder="Votre niveau actuel, vos disponibilités, ce que vous souhaitez apprendre…" {...register("message")} />
        </div>
      </div>
      <label className="flex cursor-pointer gap-3 text-[0.88rem] leading-relaxed text-ink-soft">
        <input type="checkbox" className="mt-1 size-4 shrink-0 accent-[#1f4a3a]" aria-invalid={!!errors.consent} aria-describedby="e-consent-error" {...register("consent")} />
        <span>J’accepte d’être recontacté(e) au sujet de cette formation. Mes données ne servent qu’à traiter ma demande.</span>
      </label>
      <FieldError id="e-consent-error" message={errors.consent?.message} />
      {serverError ? (
        <p role="alert" className="flex gap-2 rounded-2xl bg-[#b5483a]/10 px-4 py-3 text-sm font-medium text-[#8d3328]">
          <CircleAlert className="size-4 shrink-0 translate-y-0.5" /> {serverError}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={buttonClass("accent", "lg", "w-full sm:w-auto sm:px-10")}>
        {pending ? <LoaderCircle className="size-5 animate-spin" /> : null}
        {pending ? "Envoi…" : "Me préinscrire"}
      </button>
    </form>
  );
}
