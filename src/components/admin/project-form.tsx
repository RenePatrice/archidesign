"use client";

import { useActionState } from "react";
import { saveProject, type FormState } from "@/lib/actions/admin";
import { projectCategories } from "@/content/projects";
import { Button } from "@/components/ui/button";
import { submitNoReset } from "./submit-no-reset";
import { CheckboxField, EditorLayout, FormMessage, FormSection, SelectField, TextAreaField, TextField } from "./form-fields";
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
    <form onSubmit={submitNoReset(action)}>
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <EditorLayout
        main={
          <>
            <FormSection title="Présentation">
              <TextField name="title" label="Titre" required defaultValue={project?.title} error={e("title")} />
              <div className="grid gap-6 md:grid-cols-2">
                <SelectField name="category" label="Catégorie" defaultValue={project?.category ?? "architecture"} options={projectCategories} />
                <TextField name="slug" label="Slug (URL)" hint="Vide = généré depuis le titre." defaultValue={project?.slug} error={e("slug")} />
                <TextField name="location" label="Localisation" defaultValue={project?.location} error={e("location")} />
                <TextField name="year" label="Année" type="number" defaultValue={project?.year} error={e("year")} />
              </div>
              <TextAreaField name="summary" label="Résumé (cartes)" rows={2} required defaultValue={project?.summary} error={e("summary")} />
            </FormSection>
            <FormSection title="Étude de cas">
              <TextAreaField
                name="description"
                label="Description"
                rows={9}
                hint="Paragraphes séparés par une ligne vide. « ## » pour un intertitre, « - » pour une liste."
                defaultValue={project?.description}
              />
              <TextAreaField
                name="steps"
                label="Étapes"
                rows={4}
                hint="Une étape par ligne : « Titre : description »."
                defaultValue={project?.steps.map((s) => `${s.title} : ${s.text}`).join("\n")}
              />
              <TextAreaField name="result" label="Résultat final" rows={3} defaultValue={project?.result} />
            </FormSection>
            <FormSection title="Galerie et comparateur" description="Plans, rendus 3D, photos, et images avant / après pour le comparateur.">
              <div className="grid gap-6 md:grid-cols-2">
                <MediaInput name="beforeUrl" label="Avant" folder="projects" defaultValue={project?.before_url} error={e("beforeUrl")} />
                <MediaInput name="afterUrl" label="Après" folder="projects" defaultValue={project?.after_url} error={e("afterUrl")} />
              </div>
              <TextAreaField
                name="gallery"
                label="Galerie"
                rows={4}
                hint="Une image par ligne : « URL | texte alternatif ». Téléversez via un champ image puis copiez l’URL."
                defaultValue={project?.gallery.map((g) => `${g.url} | ${g.alt}`).join("\n")}
              />
            </FormSection>
          </>
        }
        aside={
          <>
            <FormSection title="Publication">
              <CheckboxField name="published" label="Publiée" hint="Visible sur le site public." defaultChecked={project?.published} />
              <CheckboxField name="featured" label="Mise en avant" hint="Prioritaire sur l’accueil." defaultChecked={project?.featured} />
              <TextField name="sortOrder" label="Ordre d’affichage" type="number" defaultValue={project?.sort_order ?? 0} />
              <FormMessage state={state} />
              <Button type="submit" disabled={pending} className="w-full">
                {pending ? "Enregistrement…" : "Enregistrer"}
              </Button>
            </FormSection>
            <FormSection title="Couverture">
              <MediaInput name="coverUrl" label="Image principale" folder="projects" defaultValue={project?.cover_url} error={e("coverUrl")} />
            </FormSection>
          </>
        }
      />
    </form>
  );
}
