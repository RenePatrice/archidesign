"use client";

import { useActionState, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Spinner from "react-bootstrap/Spinner";
import { Upload } from "lucide-react";
import {
  changeOwnPassword,
  saveNews,
  saveProject,
  saveTestimonial,
  signIn,
  updateQuote,
  type FormState,
} from "@/lib/actions/admin";
import { projectCategories } from "@/content/projects";
import { newsCategories } from "@/content/news";
import { quoteStatuses } from "@/lib/status";
import { CardSection, EditorLayout, FormAlert, SelectInput, Switch, TextArea, TextInput, submitNoReset } from "./fields";

function SaveButton({ pending, label = "Enregistrer" }: { pending: boolean; label?: string }) {
  return (
    <Button type="submit" variant="primary" className="w-100" disabled={pending}>
      {pending ? <Spinner size="sm" className="me-2" /> : null}
      {pending ? "Enregistrement…" : label}
    </Button>
  );
}

// ------------------------------------------------------------------ login
export function LoginForm({ hint }: { hint?: { email: string; password: string } }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, null);
  return (
    <Form onSubmit={submitNoReset(action)} noValidate>
      <TextInput name="email" label="E-mail" type="email" autoComplete="username" required error={state?.fieldErrors?.email?.[0]} defaultValue={hint?.email} />
      <TextInput name="password" label="Mot de passe" type="password" autoComplete="current-password" required error={state?.fieldErrors?.password?.[0]} />
      <FormAlert state={state} />
      <Button type="submit" size="lg" className="w-100 mt-2" disabled={pending}>
        {pending ? <Spinner size="sm" className="me-2" /> : null}Se connecter
      </Button>
    </Form>
  );
}

// ------------------------------------------------------------------ media
export function MediaInput({ name, label, defaultValue, error }: { name: string; label: string; defaultValue?: string | null; error?: string }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setMsg(null);
    setBusy(true);
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/media", { method: "POST", body }).catch(() => null);
    const json = (await res?.json().catch(() => null)) as { url?: string; error?: string } | null;
    setBusy(false);
    if (!res?.ok || !json?.url) return setMsg(json?.error ?? "Échec du téléversement.");
    setValue(json.url);
  };

  return (
    <Form.Group className="mb-3" controlId={name}>
      <Form.Label className="fw-semibold small">{label}</Form.Label>
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary URL
        <img src={value} alt="" className="d-block w-100 rounded mb-2 border" style={{ aspectRatio: "16/10", objectFit: "cover" }} />
      ) : (
        <div className="rounded mb-2 border border-dashed bg-light d-grid text-body-secondary small" style={{ aspectRatio: "16/10", placeItems: "center" }}>
          Aucune image
        </div>
      )}
      <div className="input-group">
        <Form.Control name={name} value={value} onChange={(e) => setValue(e.target.value)} placeholder="URL ou téléversement" isInvalid={!!(msg || error)} />
        <Button variant="outline-secondary" onClick={() => fileRef.current?.click()} disabled={busy}>
          {busy ? <Spinner size="sm" /> : <Upload size={16} />}
        </Button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="d-none"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void upload(f);
          e.target.value = "";
        }}
      />
      {msg || error ? <div className="invalid-feedback d-block">{msg ?? error}</div> : <Form.Text muted>JPG, PNG, WEBP ou AVIF — 8 Mo max.</Form.Text>}
    </Form.Group>
  );
}

// ------------------------------------------------------------------ devis
export function QuoteUpdateForm({ id, status, internalNotes }: { id: string; status: string; internalNotes: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateQuote, null);
  return (
    <Form onSubmit={submitNoReset(action)}>
      <input type="hidden" name="id" value={id} />
      <SelectInput name="status" label="Statut" defaultValue={status} options={quoteStatuses} />
      <TextArea name="internalNotes" label="Notes internes" rows={5} defaultValue={internalNotes} hint="Visibles uniquement par l’équipe." />
      <FormAlert state={state} />
      <SaveButton pending={pending} />
    </Form>
  );
}

// ------------------------------------------------------------------ réalisations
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
  const [state, action, pending] = useActionState<FormState, FormData>(saveProject, created ? { ok: true, message: "Réalisation créée." } : null);
  const e = (k: string) => state?.fieldErrors?.[k]?.[0];
  return (
    <Form onSubmit={submitNoReset(action)} noValidate>
      <input type="hidden" name="id" value={project?.id ?? ""} />
      <EditorLayout
        main={
          <>
            <CardSection title="Présentation">
              <TextInput name="title" label="Titre" required defaultValue={project?.title} error={e("title")} />
              <div className="row">
                <div className="col-md-6">
                  <SelectInput name="category" label="Catégorie" defaultValue={project?.category ?? "architecture"} options={projectCategories} />
                </div>
                <div className="col-md-6">
                  <TextInput name="slug" label="Adresse (slug)" hint="Vide = générée depuis le titre." defaultValue={project?.slug} error={e("slug")} />
                </div>
                <div className="col-md-6">
                  <TextInput name="location" label="Localisation" defaultValue={project?.location} error={e("location")} />
                </div>
                <div className="col-md-6">
                  <TextInput name="year" label="Année" type="number" defaultValue={project?.year} error={e("year")} />
                </div>
              </div>
              <TextArea name="summary" label="Résumé (cartes)" rows={2} required defaultValue={project?.summary} error={e("summary")} />
            </CardSection>
            <CardSection title="Étude de cas">
              <TextArea
                name="description"
                label="Description"
                rows={9}
                hint="Paragraphes séparés par une ligne vide. « ## » pour un intertitre, « - » pour une liste."
                defaultValue={project?.description}
              />
              <TextArea name="steps" label="Étapes" rows={4} hint="Une étape par ligne : « Titre : description »." defaultValue={project?.steps.map((s) => `${s.title} : ${s.text}`).join("\n")} />
              <TextArea name="result" label="Résultat final" rows={3} defaultValue={project?.result} />
            </CardSection>
            <CardSection title="Avant / après et galerie">
              <div className="row">
                <div className="col-md-6">
                  <MediaInput name="beforeUrl" label="Avant" defaultValue={project?.before_url} error={e("beforeUrl")} />
                </div>
                <div className="col-md-6">
                  <MediaInput name="afterUrl" label="Après" defaultValue={project?.after_url} error={e("afterUrl")} />
                </div>
              </div>
              <TextArea
                name="gallery"
                label="Galerie"
                rows={4}
                hint="Une image par ligne : « URL | texte alternatif ». Téléversez via un champ image puis copiez l’URL."
                defaultValue={project?.gallery.map((g) => `${g.url} | ${g.alt}`).join("\n")}
              />
            </CardSection>
          </>
        }
        aside={
          <>
            <CardSection title="Publication">
              <Switch name="published" label="Publiée" hint="Visible sur le site public." defaultChecked={project?.published} />
              <Switch name="featured" label="Mise en avant" hint="Prioritaire sur l’accueil." defaultChecked={project?.featured} />
              <TextInput name="sortOrder" label="Ordre d’affichage" type="number" defaultValue={project?.sort_order ?? 0} />
              <FormAlert state={state} />
              <SaveButton pending={pending} />
            </CardSection>
            <CardSection title="Couverture">
              <MediaInput name="coverUrl" label="Image principale" defaultValue={project?.cover_url} error={e("coverUrl")} />
            </CardSection>
          </>
        }
      />
    </Form>
  );
}

// ------------------------------------------------------------------ actualités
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
    <Form onSubmit={submitNoReset(action)} noValidate>
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <EditorLayout
        main={
          <CardSection title="Article">
            <TextInput name="title" label="Titre" required defaultValue={post?.title} error={e("title")} />
            <TextArea name="excerpt" label="Chapeau" rows={2} required defaultValue={post?.excerpt} error={e("excerpt")} />
            <TextArea
              name="body"
              label="Contenu"
              rows={18}
              hint="Paragraphes séparés par une ligne vide. « ## » pour un intertitre, « - » pour une liste, **gras**."
              defaultValue={post?.body}
            />
          </CardSection>
        }
        aside={
          <>
            <CardSection title="Publication">
              <Switch name="published" label="Publié" hint="Visible sur le site public." defaultChecked={post?.published} />
              <SelectInput name="category" label="Catégorie" defaultValue={post?.category ?? "entreprise"} options={newsCategories} />
              <TextInput name="slug" label="Adresse (slug)" hint="Vide = générée depuis le titre." defaultValue={post?.slug} error={e("slug")} />
              <FormAlert state={state} />
              <SaveButton pending={pending} />
            </CardSection>
            <CardSection title="Couverture">
              <MediaInput name="coverUrl" label="Image de couverture" defaultValue={post?.cover_url} error={e("coverUrl")} />
            </CardSection>
          </>
        }
      />
    </Form>
  );
}

// ------------------------------------------------------------------ témoignages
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
  const [state, action, pending] = useActionState<FormState, FormData>(saveTestimonial, created ? { ok: true, message: "Témoignage créé." } : null);
  const e = (k: string) => state?.fieldErrors?.[k]?.[0];
  return (
    <Form onSubmit={submitNoReset(action)} noValidate>
      <input type="hidden" name="id" value={item?.id ?? ""} />
      <EditorLayout
        main={
          <>
            <div className="alert alert-warning small">
              Uniquement des témoignages <strong>authentiques</strong>, reçus d’un client réel, avec son accord écrit pour la publication.
            </div>
            <CardSection title="Témoignage">
              <div className="row">
                <div className="col-md-6">
                  <TextInput name="authorName" label="Nom de l’auteur" required defaultValue={item?.author_name} error={e("authorName")} />
                </div>
                <div className="col-md-6">
                  <TextInput name="authorRole" label="Fonction / contexte" placeholder="ex. Client, rénovation de villa" defaultValue={item?.author_role} />
                </div>
              </div>
              <TextArea name="content" label="Texte" rows={6} required defaultValue={item?.content} error={e("content")} />
            </CardSection>
          </>
        }
        aside={
          <CardSection title="Modération">
            <Switch name="consentConfirmed" label="Accord écrit de l’auteur" hint="Requis pour publier." defaultChecked={item?.consent_confirmed} />
            <Switch name="published" label="Publié" hint="Après modération." defaultChecked={item?.published} error={e("published")} />
            <TextInput name="sortOrder" label="Ordre d’affichage" type="number" defaultValue={item?.sort_order ?? 0} />
            <FormAlert state={state} />
            <SaveButton pending={pending} />
          </CardSection>
        }
      />
    </Form>
  );
}

// ------------------------------------------------------------------ mon compte
export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changeOwnPassword, null);
  const e = (k: string) => state?.fieldErrors?.[k]?.[0];
  return (
    <Form onSubmit={submitNoReset(action)} noValidate style={{ maxWidth: 420 }}>
      <TextInput name="current" label="Mot de passe actuel" type="password" autoComplete="current-password" required error={e("current")} />
      <TextInput name="next" label="Nouveau mot de passe" type="password" autoComplete="new-password" required hint="10 caractères minimum." error={e("next")} />
      <TextInput name="confirm" label="Confirmer" type="password" autoComplete="new-password" required error={e("confirm")} />
      <FormAlert state={state} />
      <SaveButton pending={pending} label="Changer le mot de passe" />
    </Form>
  );
}
