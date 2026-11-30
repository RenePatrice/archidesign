"use client";

import { useActionState } from "react";
import { saveProject, type FormState } from "@/lib/actions/admin";
import { projectCategories } from "@/content/projects";
import { Button } from "@/components/ui/button";
import { submitNoReset } from "./submit-no-reset";
import { CheckboxField, FormMessage, SelectField, TextAreaField, TextField } from "./form-fields";
import { MediaInput } from "./media-input";

export type ProjectRecord = {
  id: string;
  title: string;
  slug: string;
  category: string;
  location: string | null;
  year: number | null;
  summary: string;
  description: string;
  steps: { title: string; text: string }[];
  result: string | null;
  cover_url: string | null;
  before_url: string | null;
  after_url: string | null;
  gallery: { url: string; alt: string }[];
  featured: boolean;
  published: boolean;
  sort_order: number;
};

export function ProjectForm({ project, created }: { project?: ProjectRecord; created?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    saveProject,
    created ? { ok: true, message: "Réalisation créée." } : null,
  );
  const e = (k: string) => state?.fieldErrors?.[k]?.[0];
  return (
    <form onSubmit={submitNoReset(action)} className="space-y-8">
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <FormMessage state={state} />
      <div className="grid gap-6 bg-blanc p-6 md:grid-cols-2">
        <TextField name="title" label="Titre" required defaultValue={project?.title} error={e("title")} className="md:col-span-2" />
        <TextField name="slug" label="Slug (URL)" hint="Laisser vide pour le générer depuis le titre." defaultValue={project?.slug} error={e("slug")} />
        <SelectField name="category" label="Catégorie" defaultValue={project?.category ?? "architecture"} options={projectCategories} />
        <TextField name="location" label="Localisation" defaultValue={project?.location} error={e("location")} />
        <TextField name="year" label="Année" type="number" defaultValue={project?.year} error={e("year")} />
        <TextAreaField name="summary" label="Résumé (cartes)" rows={2} required defaultValue={project?.summary} error={e("summary")} className="md:col-span-2" />
        <TextAreaField
          name="description"
          label="Description"
          rows={8}
          hint="Paragraphes séparés par une ligne vide. « ## » pour un intertitre, « - » pour une liste."
          defaultValue={project?.description}
          className="md:col-span-2"
        />
        <TextAreaField
          name="steps"
          label="Étapes"
          rows={4}
          hint="Une étape par ligne : « Titre : description »."
          defaultValue={project?.steps.map((s) => `${s.title} : ${s.text}`).join("\n")}
          className="md:col-span-2"
        />
        <TextAreaField name="result" label="Résultat final" rows={3} defaultValue={project?.result} className="md:col-span-2" />
      </div>

      <div className="grid gap-6 bg-blanc p-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <MediaInput name="coverUrl" label="Image de couverture" folder="projects" defaultValue={project?.cover_url} error={e("coverUrl")} />
        </div>
        <MediaInput name="beforeUrl" label="Avant (comparateur)" folder="projects" defaultValue={project?.before_url} error={e("beforeUrl")} />
        <MediaInput name="afterUrl" label="Après (comparateur)" folder="projects" defaultValue={project?.after_url} error={e("afterUrl")} />
        <TextAreaField
          name="gallery"
          label="Galerie (plans, rendus 3D, photos)"
          rows={4}
          hint="Une image par ligne : « https://… | texte alternatif ». Téléversez via un champ ci-dessus puis copiez l’URL."
          defaultValue={project?.gallery.map((g) => `${g.url} | ${g.alt}`).join("\n")}
          className="md:col-span-2"
        />
      </div>

      <div className="flex flex-col gap-4 bg-blanc p-6 sm:flex-row sm:items-center sm:gap-10">
        <CheckboxField name="published" label="Publiée" hint="Visible sur le site public." defaultChecked={project?.published} />
        <CheckboxField name="featured" label="Mise en avant" hint="Prioritaire sur l’accueil." defaultChecked={project?.featured} />
        <TextField name="sortOrder" label="Ordre" type="number" defaultValue={project?.sort_order ?? 0} className="sm:w-28" />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}
