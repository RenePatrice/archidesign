"use client";

import Link from "next/link";
import { useState, useTransition, type BaseSyntheticEvent } from "react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Check, CircleAlert, FileText, LoaderCircle, Upload, X } from "lucide-react";
import { poles } from "@/content/poles";
import { submitQuote } from "@/lib/actions/public";
import { getBrowserClient } from "@/lib/supabase/browser";
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_MAX_BYTES,
  ATTACHMENT_MAX_FILES,
  ATTACHMENT_TYPES,
  projectTypes,
  quoteSchema,
  timelines,
} from "@/lib/validation";
import { Button, LinkButton } from "@/components/ui/button";
import { FieldError, Honeypot, Input, Label, Select, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/utils";

type In = z.input<typeof quoteSchema>;
type Out = z.output<typeof quoteSchema>;

const steps: { title: string; fields: FieldPath<In>[] }[] = [
  { title: "Votre projet", fields: ["pole", "service", "projectType"] },
  { title: "Votre besoin", fields: ["description", "location", "budget", "timeline"] },
  { title: "Documents", fields: [] },
  { title: "Coordonnées", fields: ["fullName", "email", "phone", "company", "preferredContact", "consent"] },
];

function formatSize(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} Mo` : `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

export function DevisForm({ defaultPole, defaultService }: { defaultPole?: string; defaultService?: string }) {
  const [step, setStep] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<{ trackingNumber: string; failedUploads: string[] } | null>(null);
  const [pending, startTransition] = useTransition();

  const validPole = poles.find((p) => p.slug === defaultPole);
  const validService = validPole?.services.find((s) => s.slug === defaultService);

  const form = useForm<In, unknown, Out>({
    resolver: zodResolver(quoteSchema),
    mode: "onTouched",
    defaultValues: {
      pole: validPole?.slug ?? "",
      service: validService?.slug ?? "",
      projectType: undefined,
      description: "",
      location: "",
      budget: "",
      timeline: "",
      fullName: "",
      email: "",
      phone: "",
      company: "",
      preferredContact: "telephone",
      consent: false,
      attachments: [],
    },
  });
  const { register, handleSubmit, trigger, setValue, control, formState } = form;
  const errors = formState.errors;
  const poleSlug = useWatch({ control, name: "pole" });
  const selectedPole = poles.find((p) => p.slug === poleSlug);

  const goTo = (i: number) => {
    setStep(i);
    requestAnimationFrame(() => document.getElementById("devis-step-title")?.focus());
  };

  const next = async () => {
    const ok = await trigger(steps[step].fields);
    if (ok) goTo(step + 1);
  };

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setFileError(null);
    const incoming = Array.from(list);
    const accepted: File[] = [];
    for (const f of incoming) {
      if (!(ATTACHMENT_TYPES as readonly string[]).includes(f.type)) {
        setFileError(`« ${f.name} » : type non accepté (PDF, JPG, PNG, WEBP, ZIP).`);
        continue;
      }
      if (f.size > ATTACHMENT_MAX_BYTES) {
        setFileError(`« ${f.name} » dépasse 10 Mo.`);
        continue;
      }
      accepted.push(f);
    }
    setFiles((prev) => {
      const merged = [...prev, ...accepted].slice(0, ATTACHMENT_MAX_FILES);
      if (prev.length + accepted.length > ATTACHMENT_MAX_FILES) setFileError(`${ATTACHMENT_MAX_FILES} fichiers maximum.`);
      return merged;
    });
  };

  const onSubmit = (values: Out, event?: BaseSyntheticEvent) => {
    setServerError(null);
    const formEl = event?.target as HTMLFormElement | undefined;
    const honeypot = (formEl?.elements.namedItem("company_website") as HTMLInputElement | null)?.value ?? "";
    const attachments = files.map((f) => ({ name: f.name, size: f.size, type: f.type as Out["attachments"][number]["type"] }));
    startTransition(async () => {
      const res = await submitQuote({ ...values, attachments }, honeypot);
      if (!res.ok) {
        setServerError(res.error);
        if (res.fieldErrors) {
          for (const [name, msgs] of Object.entries(res.fieldErrors)) {
            if (msgs?.[0]) form.setError(name as FieldPath<In>, { message: msgs[0] });
          }
          const firstStep = steps.findIndex((s) => s.fields.some((f) => res.fieldErrors?.[f]));
          if (firstStep >= 0) goTo(firstStep);
        }
        return;
      }
      const failed: string[] = [];
      const sb = getBrowserClient();
      for (const u of res.data.uploads) {
        const file = files.find((f) => f.name === u.name);
        if (!file) {
          failed.push(u.name);
          continue;
        }
        if (u.url) {
          // local development store
          const r = await fetch(u.url, { method: "PUT", headers: { "Content-Type": file.type }, body: file }).catch(() => null);
          if (!r?.ok) failed.push(u.name);
          continue;
        }
        if (!sb) {
          failed.push(u.name);
          continue;
        }
        const { error } = await sb.storage.from("quote-attachments").uploadToSignedUrl(u.path, u.token, file, { contentType: file.type });
        if (error) failed.push(u.name);
      }
      setDone({ trackingNumber: res.data.trackingNumber, failedUploads: failed });
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  if (done) {
    return (
      <div role="status" className="bg-charbon p-8 text-ivoire md:p-14">
        <span className="flex size-12 items-center justify-center bg-terracotta">
          <Check aria-hidden className="size-6" />
        </span>
        <h2 className="mt-8 text-title">Demande enregistrée.</h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ivoire/80">
          Merci. Notre équipe étudie votre demande et revient vers vous rapidement. Conservez votre numéro de suivi :
        </p>
        <p className="mt-6 inline-block border border-ivoire/30 px-6 py-4 font-display text-4xl tracking-wide text-sable">
          {done.trackingNumber}
        </p>
        {done.failedUploads.length ? (
          <p className="mt-6 flex max-w-xl gap-2 text-sm text-terracotta-light">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
            Certains fichiers n’ont pas pu être transmis ({done.failedUploads.join(", ")}). Vous pourrez les envoyer à notre équipe lors
            de notre prise de contact.
          </p>
        ) : null}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <LinkButton href="/devis/suivi" variant="primary">
            Suivre ma demande
          </LinkButton>
          <LinkButton href="/" variant="outline-light" arrow={false}>
            Retour à l’accueil
          </LinkButton>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, (errs) => {
        const first = steps.findIndex((s) => s.fields.some((f) => f in errs));
        if (first >= 0 && first !== step) goTo(first);
      })}
      noValidate
      className="relative"
      aria-describedby="devis-steps"
    >
      <Honeypot />

      {/* progress */}
      <ol id="devis-steps" className="grid grid-cols-4 gap-2" aria-label="Étapes de la demande">
        {steps.map((s, i) => (
          <li key={s.title}>
            <span className={cn("block h-1 transition-colors duration-500", i <= step ? "bg-terracotta" : "bg-charbon/15")} />
            <span className={cn("mt-3 hidden text-xs font-bold uppercase tracking-[0.14em] sm:block", i === step ? "text-charbon" : "text-encre/70")}>
              {i + 1}. {s.title}
            </span>
            <span className="sr-only">{i < step ? "(terminée)" : i === step ? "(en cours)" : ""}</span>
          </li>
        ))}
      </ol>

      <h2 id="devis-step-title" tabIndex={-1} className="mt-12 text-3xl outline-none md:text-4xl">
        <span className="text-terracotta">{step + 1}/4</span> {steps[step].title}
      </h2>

      <div className="mt-10 space-y-10">
        {/* ---------------- step 1 */}
        <fieldset hidden={step !== 0} className="space-y-10">
          <legend className="sr-only">Votre projet</legend>
          <div>
            <p className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-encre" id="pole-label">
              Pôle concerné <span className="text-terracotta">*</span>
            </p>
            <div role="radiogroup" aria-labelledby="pole-label" className="mt-4 grid gap-3 sm:grid-cols-2">
              {poles.map((p) => (
                <label
                  key={p.slug}
                  className={cn(
                    "flex cursor-pointer items-start gap-4 border p-4 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-terracotta",
                    poleSlug === p.slug ? "border-charbon bg-charbon text-ivoire" : "border-charbon/20 hover:border-charbon",
                  )}
                >
                  <input
                    type="radio"
                    value={p.slug}
                    className="sr-only"
                    {...register("pole", { onChange: () => setValue("service", "") })}
                  />
                  <span className={cn("font-display text-2xl", poleSlug === p.slug ? "text-terracotta-light" : "text-terracotta")}>{p.number}</span>
                  <span className="text-sm font-semibold leading-snug">{p.title}</span>
                </label>
              ))}
            </div>
            <FieldError id="pole-error" message={errors.pole?.message} />
          </div>

          {selectedPole ? (
            <div>
              <Label htmlFor="service">Prestation</Label>
              <Select id="service" {...register("service")}>
                <option value="">Je ne sais pas encore / plusieurs prestations</option>
                {selectedPole.services.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.title}
                  </option>
                ))}
              </Select>
              <FieldError id="service-error" message={errors.service?.message} />
            </div>
          ) : null}

          <div>
            <Label htmlFor="projectType" required>
              Type de projet
            </Label>
            <Select id="projectType" aria-invalid={!!errors.projectType} aria-describedby="projectType-error" defaultValue="" {...register("projectType")}>
              <option value="" disabled>
                Choisir…
              </option>
              {projectTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
            <FieldError id="projectType-error" message={errors.projectType?.message} />
          </div>
        </fieldset>

        {/* ---------------- step 2 */}
        <fieldset hidden={step !== 1} className="space-y-10">
          <legend className="sr-only">Votre besoin</legend>
          <div>
            <Label htmlFor="description" required>
              Description du besoin
            </Label>
            <Textarea
              id="description"
              rows={6}
              placeholder="Décrivez votre projet : surfaces, usages, état actuel, attentes…"
              aria-invalid={!!errors.description}
              aria-describedby="description-error"
              {...register("description")}
            />
            <FieldError id="description-error" message={errors.description?.message} />
          </div>
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <Label htmlFor="location">Localisation du projet</Label>
              <Input id="location" placeholder="Quartier, commune, ville" autoComplete="address-level2" {...register("location")} />
              <FieldError id="location-error" message={errors.location?.message} />
            </div>
            <div>
              <Label htmlFor="budget">Budget indicatif</Label>
              <Input id="budget" placeholder="Montant approximatif ou « à définir »" {...register("budget")} />
              <FieldError id="budget-error" message={errors.budget?.message} />
            </div>
          </div>
          <div>
            <Label htmlFor="timeline">Délai souhaité</Label>
            <Select id="timeline" {...register("timeline")}>
              <option value="">Non précisé</option>
              {timelines.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>
        </fieldset>

        {/* ---------------- step 3 */}
        <fieldset hidden={step !== 2}>
          <legend className="sr-only">Documents</legend>
          <p className="max-w-2xl text-charbon-soft">
            Plans, photos, croquis, références ou fichiers à imprimer (facultatif). {ATTACHMENT_MAX_FILES} fichiers maximum, 10 Mo
            chacun — PDF, JPG, PNG, WEBP ou ZIP. Les fichiers d’impression sont vérifiés par notre équipe avant production.
          </p>
          <label
            htmlFor="files"
            className="mt-8 flex cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-charbon/30 bg-ivoire-deep/50 px-6 py-12 text-center transition-colors hover:border-terracotta has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-terracotta"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addFiles(e.dataTransfer.files);
            }}
          >
            <Upload aria-hidden className="size-7 text-terracotta" />
            <span className="font-semibold">Déposer des fichiers ou parcourir</span>
            <span className="text-sm text-encre">
              {files.length}/{ATTACHMENT_MAX_FILES} fichier{files.length > 1 ? "s" : ""}
            </span>
            <input
              id="files"
              type="file"
              multiple
              accept={ATTACHMENT_ACCEPT}
              className="sr-only"
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
          {fileError ? (
            <p role="alert" className="mt-3 text-sm font-medium text-terracotta-deep">
              {fileError}
            </p>
          ) : null}
          {files.length ? (
            <ul className="mt-6 divide-y divide-charbon/10 border-y border-charbon/10">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center gap-3 py-3 text-sm">
                  <FileText aria-hidden className="size-4 shrink-0 text-olive" />
                  <span className="min-w-0 flex-1 truncate">{f.name}</span>
                  <span className="text-encre">{formatSize(f.size)}</span>
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                    className="inline-flex size-9 items-center justify-center hover:text-terracotta"
                    aria-label={`Retirer ${f.name}`}
                  >
                    <X className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </fieldset>

        {/* ---------------- step 4 */}
        <fieldset hidden={step !== 3} className="space-y-10">
          <legend className="sr-only">Coordonnées</legend>
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <Label htmlFor="fullName" required>
                Nom complet
              </Label>
              <Input id="fullName" autoComplete="name" aria-invalid={!!errors.fullName} aria-describedby="fullName-error" {...register("fullName")} />
              <FieldError id="fullName-error" message={errors.fullName?.message} />
            </div>
            <div>
              <Label htmlFor="company">Entreprise / organisation</Label>
              <Input id="company" autoComplete="organization" {...register("company")} />
            </div>
            <div>
              <Label htmlFor="email" required>
                E-mail
              </Label>
              <Input id="email" type="email" autoComplete="email" inputMode="email" aria-invalid={!!errors.email} aria-describedby="email-error" {...register("email")} />
              <FieldError id="email-error" message={errors.email?.message} />
            </div>
            <div>
              <Label htmlFor="phone" required>
                Téléphone
              </Label>
              <Input id="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+224 …" aria-invalid={!!errors.phone} aria-describedby="phone-error" {...register("phone")} />
              <FieldError id="phone-error" message={errors.phone?.message} />
            </div>
          </div>
          <fieldset>
            <legend className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-encre">Comment préférez-vous être contacté ?</legend>
            <div className="mt-4 flex flex-wrap gap-3">
              {(
                [
                  ["telephone", "Téléphone"],
                  ["whatsapp", "WhatsApp"],
                  ["email", "E-mail"],
                ] as const
              ).map(([value, label]) => (
                <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 border border-charbon/20 px-4 text-sm font-semibold has-[:checked]:border-charbon has-[:checked]:bg-charbon has-[:checked]:text-ivoire has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-terracotta">
                  <input type="radio" value={value} className="sr-only" {...register("preferredContact")} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
              <input
                type="checkbox"
                className="mt-1 size-4 shrink-0 accent-terracotta"
                aria-invalid={!!errors.consent}
                aria-describedby="consent-error"
                {...register("consent")}
              />
              <span>
                J’accepte que les informations saisies soient utilisées par ARCHI-DESIGN GUINÉE pour traiter ma demande et me recontacter.
                Voir la{" "}
                <Link href="/confidentialite" className="underline underline-offset-4" target="_blank">
                  politique de confidentialité
                </Link>
                . <span className="text-terracotta">*</span>
              </span>
            </label>
            <FieldError id="consent-error" message={errors.consent?.message} />
          </div>
        </fieldset>
      </div>

      {serverError ? (
        <p role="alert" className="mt-10 flex gap-2 border-l-2 border-terracotta-deep bg-terracotta/10 px-4 py-3 text-sm font-medium text-terracotta-deep">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {serverError}
        </p>
      ) : null}

      <div className="mt-12 flex flex-col-reverse gap-3 border-t border-charbon/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
        {step > 0 ? (
          <Button type="button" variant="ghost" onClick={() => goTo(step - 1)} disabled={pending}>
            ← Étape précédente
          </Button>
        ) : (
          <span />
        )}
        {step < steps.length - 1 ? (
          <Button type="button" onClick={next} arrow>
            Continuer
          </Button>
        ) : (
          <Button type="submit" disabled={pending} size="lg">
            {pending ? (
              <>
                <LoaderCircle aria-hidden className="size-4 animate-spin" /> Envoi en cours…
              </>
            ) : (
              "Envoyer ma demande"
            )}
          </Button>
        )}
      </div>
    </form>
  );
}
