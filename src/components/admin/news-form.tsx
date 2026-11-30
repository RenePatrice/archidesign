"use client";

import { useActionState } from "react";
import { saveNews, type FormState } from "@/lib/actions/admin";
import { newsCategories } from "@/content/news";
import { Button } from "@/components/ui/button";
import { submitNoReset } from "./submit-no-reset";
import { CheckboxField, FormMessage, SelectField, TextAreaField, TextField } from "./form-fields";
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
    <form onSubmit={submitNoReset(action)} className="space-y-8">
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <FormMessage state={state} />
      <div className="grid gap-6 bg-blanc p-6 md:grid-cols-2">
        <TextField name="title" label="Titre" required defaultValue={post?.title} error={e("title")} className="md:col-span-2" />
        <TextField name="slug" label="Slug (URL)" hint="Laisser vide pour le générer depuis le titre." defaultValue={post?.slug} error={e("slug")} />
        <SelectField name="category" label="Catégorie" defaultValue={post?.category ?? "entreprise"} options={newsCategories} />
        <TextAreaField name="excerpt" label="Chapeau" rows={2} required defaultValue={post?.excerpt} error={e("excerpt")} className="md:col-span-2" />
        <div className="md:col-span-2">
          <MediaInput name="coverUrl" label="Image de couverture" folder="news" defaultValue={post?.cover_url} error={e("coverUrl")} />
        </div>
        <TextAreaField
          name="body"
          label="Contenu"
          rows={16}
          hint="Paragraphes séparés par une ligne vide. « ## » pour un intertitre, « - » pour une liste, **gras**."
          defaultValue={post?.body}
          className="md:col-span-2"
        />
      </div>
      <div className="bg-blanc p-6">
        <CheckboxField name="published" label="Publié" hint="Visible sur le site public." defaultChecked={post?.published} />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}
