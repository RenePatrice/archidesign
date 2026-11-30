"use client";

import { useActionState, useEffect, useRef } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import Spinner from "react-bootstrap/Spinner";
import { saveProduct, saveSession, saveTraining, updateEnrollmentStatus, updateOrderStatus } from "@/lib/actions/admin-commerce";
import type { FormState } from "@/lib/actions/admin";
import { ORDER_STATUS, shopCategories } from "@/content/shop";
import { ENROLLMENT_STATUS, SESSION_STATUS } from "@/content/trainings";
import { CardSection, EditorLayout, FormAlert, SelectInput, Switch, TextArea, TextInput, submitNoReset } from "./fields";
import { MediaInput } from "./forms";

function Save({ pending, label = "Enregistrer", className = "w-100" }: { pending: boolean; label?: string; className?: string }) {
  return (
    <Button type="submit" variant="primary" className={className} disabled={pending}>
      {pending ? <Spinner size="sm" className="me-2" /> : null}
      {pending ? "Enregistrement…" : label}
    </Button>
  );
}

const toOptions = (o: Record<string, string>) => Object.entries(o).map(([value, label]) => ({ value, label }));

// ------------------------------------------------------------------ produit
export type ProductRecord = {
  id: string;
  title: string;
  slug: string;
  category_slug: string | null;
  description: string;
  price_gnf: number | null;
  unit: string | null;
  stock: number;
  stock_alert: number;
  images: string[];
  featured: boolean;
  published: boolean;
  sort_order: number;
};

export function ProductForm({ product, created }: { product?: ProductRecord; created?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, created ? { ok: true, message: "Produit créé." } : null);
  const e = (k: string) => state?.fieldErrors?.[k]?.[0];
  return (
    <Form onSubmit={submitNoReset(action)} noValidate>
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <EditorLayout
        main={
          <>
            <CardSection title="Produit">
              <TextInput name="title" label="Nom du produit" required defaultValue={product?.title} error={e("title")} />
              <div className="row">
                <div className="col-md-6">
                  <SelectInput name="category" label="Catégorie" defaultValue={product?.category_slug ?? shopCategories[0].slug} options={shopCategories.map((c) => ({ value: c.slug, label: c.title }))} />
                </div>
                <div className="col-md-6">
                  <TextInput name="slug" label="Adresse (slug)" hint="Vide = générée depuis le nom." defaultValue={product?.slug} error={e("slug")} />
                </div>
              </div>
              <TextArea
                name="description"
                label="Description"
                rows={8}
                hint="La première phrase sert d’accroche sur les cartes. Les lignes commençant par « - » deviennent les points clés."
                defaultValue={product?.description}
                error={e("description")}
              />
            </CardSection>
            <CardSection title="Prix et stock">
              <div className="row">
                <div className="col-md-6 mb-3">
                  <Form.Label htmlFor="price" className="fw-semibold small">
                    Prix
                  </Form.Label>
                  <InputGroup hasValidation>
                    <Form.Control id="price" name="price" inputMode="numeric" defaultValue={product?.price_gnf ?? ""} isInvalid={!!e("price")} placeholder="Vide = prix sur demande" />
                    <InputGroup.Text>GNF</InputGroup.Text>
                    <Form.Control.Feedback type="invalid">{e("price")}</Form.Control.Feedback>
                  </InputGroup>
                </div>
                <div className="col-md-6">
                  <TextInput name="unit" label="Unité de vente" placeholder="seau de 20 L, kit, pièce…" defaultValue={product?.unit} error={e("unit")} />
                </div>
                <div className="col-md-6">
                  <TextInput name="stock" label="Stock disponible" type="number" defaultValue={product?.stock ?? 0} error={e("stock")} hint="Diminue automatiquement à chaque commande." />
                </div>
                <div className="col-md-6">
                  <TextInput name="stockAlert" label="Seuil d’alerte" type="number" defaultValue={product?.stock_alert ?? 3} error={e("stockAlert")} hint="Alerte « stock faible » à partir de ce niveau." />
                </div>
              </div>
            </CardSection>
            <CardSection title="Galerie" description="Images supplémentaires : une URL par ligne (téléversez via le champ image, puis copiez l’URL).">
              <TextArea name="gallery" label="Autres images" rows={3} defaultValue={product?.images.slice(1).join("\n")} />
            </CardSection>
          </>
        }
        aside={
          <>
            <CardSection title="Publication">
              <Switch name="published" label="En vente" hint="Visible dans la boutique." defaultChecked={product?.published} />
              <Switch name="featured" label="Coup de cœur" hint="Mis en avant en tête de boutique." defaultChecked={product?.featured} />
              <TextInput name="sortOrder" label="Ordre d’affichage" type="number" defaultValue={product?.sort_order ?? 0} />
              <FormAlert state={state} />
              <Save pending={pending} />
            </CardSection>
            <CardSection title="Image principale">
              <MediaInput name="image" label="Photo du produit" defaultValue={product?.images[0]} error={e("image")} />
            </CardSection>
          </>
        }
      />
    </Form>
  );
}

// ------------------------------------------------------------------ commande
export function OrderStatusForm({ id, status }: { id: string; status: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateOrderStatus, null);
  return (
    <Form onSubmit={submitNoReset(action)}>
      <input type="hidden" name="id" value={id} />
      <SelectInput name="status" label="Statut de la commande" defaultValue={status} options={toOptions(ORDER_STATUS)} hint="Annuler une commande remet les articles en stock." />
      <FormAlert state={state} />
      <Save pending={pending} label="Mettre à jour" />
    </Form>
  );
}

// ------------------------------------------------------------------ formation
export type TrainingRecord = {
  id: string;
  title: string;
  slug: string;
  theme: string | null;
  summary: string;
  description: string;
  program: { title: string; description?: string }[];
  outcomes: string[];
  requirements: string[];
  audience: string | null;
  level: string | null;
  format: string | null;
  duration: string | null;
  price_gnf: number | null;
  admission: string | null;
  image_url: string | null;
  published: boolean;
  sort_order: number;
};

export function TrainingForm({ training, created, defaults }: { training?: TrainingRecord; created?: boolean; defaults?: Partial<TrainingRecord> }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveTraining, created ? { ok: true, message: "Formation créée." } : null);
  const e = (k: string) => state?.fieldErrors?.[k]?.[0];
  const t = training ?? defaults;
  return (
    <Form onSubmit={submitNoReset(action)} noValidate>
      <input type="hidden" name="id" value={training?.id ?? ""} />
      <EditorLayout
        main={
          <>
            <CardSection title="Présentation">
              <TextInput name="title" label="Titre" required defaultValue={t?.title} error={e("title")} />
              <div className="row">
                <div className="col-md-6">
                  <TextInput name="theme" label="Thématique" placeholder="Architecture, Peinture…" defaultValue={t?.theme} error={e("theme")} />
                </div>
                <div className="col-md-6">
                  <TextInput name="slug" label="Adresse (slug)" hint="Vide = générée depuis le titre." defaultValue={t?.slug} error={e("slug")} />
                </div>
              </div>
              <TextArea name="summary" label="Accroche" rows={2} required defaultValue={t?.summary} error={e("summary")} hint="Une phrase, affichée sur les cartes et en tête de page." />
              <TextArea name="description" label="Description" rows={5} defaultValue={t?.description} error={e("description")} />
            </CardSection>
            <CardSection title="Programme">
              <TextArea
                name="program"
                label="Modules"
                rows={8}
                required
                hint="Un module par ligne : « Titre : description »."
                defaultValue={t?.program?.map((m) => (m.description ? `${m.title} : ${m.description}` : m.title)).join("\n")}
                error={e("program")}
              />
              <TextArea name="outcomes" label="Ce que l’on apprend" rows={5} hint="Une compétence par ligne." defaultValue={t?.outcomes?.join("\n")} error={e("outcomes")} />
              <div className="row">
                <div className="col-md-6">
                  <TextArea name="requirements" label="Prérequis" rows={3} hint="Un par ligne." defaultValue={t?.requirements?.join("\n")} />
                </div>
                <div className="col-md-6">
                  <TextArea name="audience" label="Public" rows={3} defaultValue={t?.audience} />
                </div>
              </div>
            </CardSection>
            <CardSection title="Informations pratiques" description="Laissez vide ce qui n’est pas encore fixé : le site affiche « Communiqué à la préinscription ».">
              <div className="row">
                <div className="col-md-6">
                  <TextInput name="duration" label="Durée" placeholder="ex. 3 mois, 60 heures" defaultValue={t?.duration} />
                </div>
                <div className="col-md-6">
                  <TextInput name="format" label="Format" placeholder="Présentiel, en ligne, mixte" defaultValue={t?.format} />
                </div>
                <div className="col-md-6">
                  <TextInput name="level" label="Niveau" placeholder="Débutant, intermédiaire…" defaultValue={t?.level} />
                </div>
                <div className="col-md-6 mb-3">
                  <Form.Label htmlFor="price" className="fw-semibold small">
                    Tarif
                  </Form.Label>
                  <InputGroup hasValidation>
                    <Form.Control id="price" name="price" inputMode="numeric" defaultValue={t?.price_gnf ?? ""} isInvalid={!!e("price")} placeholder="Vide = sur demande" />
                    <InputGroup.Text>GNF</InputGroup.Text>
                    <Form.Control.Feedback type="invalid">{e("price")}</Form.Control.Feedback>
                  </InputGroup>
                </div>
              </div>
              <TextInput name="admission" label="Conditions d’admission" defaultValue={t?.admission} className="mb-0" />
            </CardSection>
          </>
        }
        aside={
          <>
            <CardSection title="Publication">
              <Switch name="published" label="Publiée" hint="Visible dans le catalogue des formations." defaultChecked={training?.published} />
              <TextInput name="sortOrder" label="Ordre d’affichage" type="number" defaultValue={t?.sort_order ?? 0} />
              <FormAlert state={state} />
              <Save pending={pending} />
            </CardSection>
            <CardSection title="Visuel">
              <MediaInput name="image" label="Image de la formation" defaultValue={t?.image_url} error={e("image")} />
            </CardSection>
          </>
        }
      />
    </Form>
  );
}

// ------------------------------------------------------------------ session
export type SessionRecord = { id: string; training_id: string; starts_on: string; ends_on: string | null; seats: number | null; location: string | null; schedule: string | null; status: string };

export function SessionForm({ session, trainings, fixedTraining, compact }: { session?: SessionRecord; trainings: { id: string; title: string }[]; fixedTraining?: string; compact?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveSession, null);
  const e = (k: string) => state?.fieldErrors?.[k]?.[0];
  const formRef = useRef<HTMLFormElement>(null);
  // empty the form after a successful creation (values are kept on errors)
  useEffect(() => {
    if (!session && state?.ok) formRef.current?.reset();
  }, [state, session]);
  return (
    <Form ref={formRef} onSubmit={submitNoReset(action)} noValidate>
      <input type="hidden" name="id" value={session?.id ?? ""} />
      {fixedTraining ? (
        <input type="hidden" name="trainingId" value={fixedTraining} />
      ) : (
        <Form.Group className="mb-3" controlId="trainingId">
          <Form.Label className="fw-semibold small">Formation</Form.Label>
          <Form.Select name="trainingId" defaultValue={session?.training_id ?? ""} isInvalid={!!e("trainingId")}>
            <option value="" disabled>
              Choisir…
            </option>
            {trainings.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </Form.Select>
          <Form.Control.Feedback type="invalid">{e("trainingId")}</Form.Control.Feedback>
        </Form.Group>
      )}
      <div className="row g-2">
        <div className="col-6">
          <TextInput name="startsOn" label="Début" type="date" required defaultValue={session?.starts_on} error={e("startsOn")} />
        </div>
        <div className="col-6">
          <TextInput name="endsOn" label="Fin" type="date" defaultValue={session?.ends_on} error={e("endsOn")} />
        </div>
        <div className={compact ? "col-6" : "col-md-6"}>
          <TextInput name="seats" label="Places" type="number" defaultValue={session?.seats} error={e("seats")} hint="Vide = non limité" />
        </div>
        <div className={compact ? "col-6" : "col-md-6"}>
          <SelectInput name="status" label="Statut" defaultValue={session?.status ?? "ouverte"} options={toOptions(SESSION_STATUS)} />
        </div>
      </div>
      <TextInput name="location" label="Lieu" placeholder="ex. Conakry — atelier" defaultValue={session?.location} error={e("location")} />
      <TextInput name="schedule" label="Horaires" placeholder="ex. Lun–ven, 9 h – 13 h" defaultValue={session?.schedule} error={e("schedule")} />
      <FormAlert state={state} />
      <Save pending={pending} label={session ? "Enregistrer la session" : "Ajouter la session"} />
    </Form>
  );
}

// ------------------------------------------------------------------ inscription
export function EnrollmentStatusForm({ id, status }: { id: string; status: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateEnrollmentStatus, null);
  return (
    <Form onSubmit={submitNoReset(action)}>
      <input type="hidden" name="id" value={id} />
      <SelectInput name="status" label="Statut" defaultValue={status} options={toOptions(ENROLLMENT_STATUS)} />
      <FormAlert state={state} />
      <Save pending={pending} label="Mettre à jour" />
    </Form>
  );
}
