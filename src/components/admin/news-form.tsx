"use client";

import { useActionState } from "react";
import { saveNews, type FormState } from "@/lib/actions/admin";
import { newsCategories } from "@/content/news";
import { Button } from "@/components/ui/button";
import { submitNoReset } from "./submit-no-reset";
import { CheckboxField, EditorLayout, FormMessage, FormSection, SelectField, TextAreaField, TextField } from "./form-fields";
import { MediaInput } from "./media-input";

export type NewsRecord = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  body: string;
  cover_url: string | null;
  published: boolean;
};

export function NewsForm({ post, created }: { post?: NewsRecord; created?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveNews, created ? { ok: true, message: "Article créé." } : null);
  const e = (k: string) => state?.fieldErrors?.[k]?.[0];
  return (
    <form onSubmit={submitNoReset(action)}>
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <EditorLayout
        main={
          <>
            <FormSection title="Article">
              <TextField name="title" label="Titre" required defaultValue={post?.title} error={e("title")} />
              <TextAreaField name="excerpt" label="Chapeau" rows={2} required defaultValue={post?.excerpt} error={e("excerpt")} />
              <TextAreaField
                name="body"
                label="Contenu"
                rows={18}
                hint="Paragraphes séparés par une ligne vide. « ## » pour un intertitre, « - » pour une liste, **gras**."
                defaultValue={post?.body}
              />
            </FormSection>
          </>
        }
        aside={
          <>
            <FormSection title="Publication">
              <CheckboxField name="published" label="Publié" hint="Visible sur le site public." defaultChecked={post?.published} />
              <SelectField name="category" label="Catégorie" defaultValue={post?.category ?? "entreprise"} options={newsCategories} />
              <TextField name="slug" label="Slug (URL)" hint="Vide = généré depuis le titre." defaultValue={post?.slug} error={e("slug")} />
              <FormMessage state={state} />
              <Button type="submit" disabled={pending} className="w-full">
                {pending ? "Enregistrement…" : "Enregistrer"}
              </Button>
            </FormSection>
            <FormSection title="Couverture">
              <MediaInput name="coverUrl" label="Image de couverture" folder="news" defaultValue={post?.cover_url} error={e("coverUrl")} />
            </FormSection>
          </>
        }
      />
    </form>
  );
}
