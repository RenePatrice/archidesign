"use client";

import Link from "next/link";
import { useState, useTransition, type BaseSyntheticEvent } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Check, CircleAlert, LoaderCircle } from "lucide-react";
import { submitContact } from "@/lib/actions/public";
import { contactSchema } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { FieldError, Honeypot, Input, Label, Textarea } from "@/components/ui/field";

type In = z.input<typeof contactSchema>;
type Out = z.output<typeof contactSchema>;

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const { register, handleSubmit, setError, reset, formState } = useForm<In, unknown, Out>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { fullName: "", email: "", phone: "", subject: "", message: "", consent: false },
  });
  const errors = formState.errors;

  const onSubmit = (values: Out, event?: BaseSyntheticEvent) => {
    setServerError(null);
    const formEl = event?.target as HTMLFormElement | undefined;
    const honeypot = (formEl?.elements.namedItem("company_website") as HTMLInputElement | null)?.value ?? "";
    startTransition(async () => {
      const res = await submitContact(values, honeypot);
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
      <div role="status" className="rounded-[1.5rem] bg-linen p-8 md:p-10">
        <span className="flex size-11 items-center justify-center rounded-full bg-forest-soft text-paper">
          <Check aria-hidden className="size-5" />
        </span>
        <p className="mt-6 font-display text-3xl">Message envoyé.</p>
        <p className="mt-3 text-ink-soft">Merci, notre équipe vous répond dans les meilleurs délais.</p>
        <Button type="button" variant="outline" className="mt-8" onClick={() => setSent(false)}>
          Envoyer un autre message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative space-y-10">
      <Honeypot />
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <Label htmlFor="c-name" required>
            Nom complet
          </Label>
          <Input id="c-name" autoComplete="name" aria-invalid={!!errors.fullName} aria-describedby="c-name-error" {...register("fullName")} />
          <FieldError id="c-name-error" message={errors.fullName?.message} />
        </div>
        <div>
          <Label htmlFor="c-email" required>
            E-mail
          </Label>
          <Input id="c-email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby="c-email-error" {...register("email")} />
          <FieldError id="c-email-error" message={errors.email?.message} />
        </div>
        <div>
          <Label htmlFor="c-phone">Téléphone</Label>
          <Input id="c-phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} aria-describedby="c-phone-error" {...register("phone")} />
          <FieldError id="c-phone-error" message={errors.phone?.message} />
        </div>
        <div>
          <Label htmlFor="c-subject" required>
            Objet
          </Label>
          <Input id="c-subject" aria-invalid={!!errors.subject} aria-describedby="c-subject-error" {...register("subject")} />
          <FieldError id="c-subject-error" message={errors.subject?.message} />
        </div>
      </div>
      <div>
        <Label htmlFor="c-message" required>
          Message
        </Label>
        <Textarea id="c-message" rows={6} aria-invalid={!!errors.message} aria-describedby="c-message-error" {...register("message")} />
        <FieldError id="c-message-error" message={errors.message?.message} />
      </div>
      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input type="checkbox" className="mt-1 size-4 shrink-0 accent-forest" aria-invalid={!!errors.consent} aria-describedby="c-consent-error" {...register("consent")} />
          <span>
            J’accepte que mes informations soient utilisées pour répondre à mon message (
            <Link href="/confidentialite" className="underline underline-offset-4">
              confidentialité
            </Link>
            ). <span className="text-forest">*</span>
          </span>
        </label>
        <FieldError id="c-consent-error" message={errors.consent?.message} />
      </div>
      {serverError ? (
        <p role="alert" className="flex gap-2 border-l-2 border-forest-deep bg-forest/10 px-4 py-3 text-sm font-medium text-forest-deep">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {serverError}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} size="lg">
        {pending ? (
          <>
            <LoaderCircle aria-hidden className="size-4 animate-spin" /> Envoi…
          </>
        ) : (
          "Envoyer le message"
        )}
      </Button>
    </form>
  );
}
