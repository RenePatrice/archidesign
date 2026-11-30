"use client";

import { useActionState } from "react";
import { saveTestimonial, type FormState } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";
import { submitNoReset } from "./submit-no-reset";
import { CheckboxField, EditorLayout, FormMessage, FormSection, TextAreaField, TextField } from "./form-fields";

export type TestimonialRecord = {
  id: string;
  author_name: string;
  author_role: string | null;
  content: string;
  consent_confirmed: boolean;
  published: boolean;
  sort_order: number;
};

export function TestimonialForm({ item, created }: { item?: TestimonialRecord; created?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveTestimonial,
    created ? { ok: true, message: "Témoignage créé." } : null,
  );
  const e = (k: string) => state?.fieldErrors?.[k]?.[0];
  return (
    <form onSubmit={submitNoReset(action)}>
      <input type="hidden" name="id" value={item?.id ?? ""} />
      <EditorLayout
        main={
          <>
            <p className="border-l-2 border-terracotta bg-terracotta/10 px-4 py-3 text-sm">
              Uniquement des témoignages <strong>authentiques</strong>, reçus d’un client réel, avec son accord écrit pour la publication.
            </p>
            <FormSection title="Témoignage">
              <div className="grid gap-6 md:grid-cols-2">
                <TextField name="authorName" label="Nom de l’auteur" required defaultValue={item?.author_name} error={e("authorName")} />
                <TextField name="authorRole" label="Fonction / contexte" placeholder="ex. Client, rénovation de villa" defaultValue={item?.author_role} />
              </div>
              <TextAreaField name="content" label="Texte" rows={6} required defaultValue={item?.content} error={e("content")} />
            </FormSection>
          </>
        }
        aside={
          <FormSection title="Modération">
            <CheckboxField
              name="consentConfirmed"
              label="Accord de l’auteur confirmé"
              hint="L’auteur a accepté par écrit la publication."
              defaultChecked={item?.consent_confirmed}
            />
            <CheckboxField name="published" label="Publié" hint="Après modération uniquement." defaultChecked={item?.published} error={e("published")} />
            <TextField name="sortOrder" label="Ordre d’affichage" type="number" defaultValue={item?.sort_order ?? 0} />
            <FormMessage state={state} />
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </FormSection>
        }
      />
    </form>
  );
}
