"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, useTransition, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { ArrowLeft, Bike, Check, CircleAlert, HandCoins, LoaderCircle, Lock, PartyPopper, Smartphone, Store } from "lucide-react";
import { formatGnf } from "@/content/shop";
import { placeOrder, type OrderReceipt } from "@/lib/actions/shop";
import { orderSchema } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { FieldError, Honeypot, Input, Label, Textarea } from "@/components/ui/field";
import { cart, useCart, useHydrated } from "./cart-store";
import { CartLineRow, CartThumb, EmptyCart } from "./cart-ui";

const RECEIPT_KEY = "ad_last_order";

// ------------------------------------------------------------------ /panier
function Loading() {
  return (
    <div className="mt-16 flex justify-center text-ink-soft" role="status">
      <LoaderCircle className="size-6 animate-spin" />
      <span className="sr-only">Chargement…</span>
    </div>
  );
}

export function CartPageContent() {
  const { lines, subtotal, count } = useCart();
  const hydrated = useHydrated();
  if (!hydrated) return <Loading />;
  if (!lines.length) return <EmptyCart />;
  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-12">
      <ul className="divide-y divide-ink/8 rounded-[1.75rem] bg-blanc px-6 shadow-[0_1px_2px_rgb(27_36_32/0.04)] lg:col-span-8 md:px-8">
        {lines.map((l) => (
          <CartLineRow key={l.slug} line={l} />
        ))}
      </ul>
      <aside className="lg:col-span-4">
        <div className="rounded-[1.75rem] bg-linen p-6 md:p-8 lg:sticky lg:top-28">
          <p className="font-display text-2xl">Récapitulatif</p>
          <dl className="mt-6 space-y-3 text-[0.95rem]">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Articles ({count})</dt>
              <dd className="tabular-nums">{formatGnf(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Livraison</dt>
              <dd>Selon le mode choisi</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-ink/10 pt-4">
              <dt className="font-medium">Total articles</dt>
              <dd className="font-display text-3xl tabular-nums">{formatGnf(subtotal)}</dd>
            </div>
          </dl>
          <Link href="/commande" className={buttonClass("accent", "lg", "mt-8 w-full")}>
            Passer commande
          </Link>
          <Link href="/boutique" className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-forest hover:underline">
            <ArrowLeft className="size-4" /> Continuer mes achats
          </Link>
        </div>
      </aside>
    </div>
  );
}

// ------------------------------------------------------------------ /commande
type Form = {
  fullName: string;
  email: string;
  phone: string;
  deliveryMode: "retrait" | "livraison";
  address: string;
  city: string;
  notes: string;
};
type Errors = Partial<Record<keyof Form | "items", string>>;

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-[1.75rem] bg-blanc p-6 shadow-[0_1px_2px_rgb(27_36_32/0.04),0_24px_48px_-36px_rgb(27_36_32/0.3)] md:p-8">
      <legend className="sr-only">{title}</legend>
      <div className="flex items-center gap-3">
        <span className="flex size-8 items-center justify-center rounded-full bg-forest font-display text-paper">{n}</span>
        <p aria-hidden className="font-display text-2xl">
          {title}
        </p>
      </div>
      <div className="mt-6">{children}</div>
    </fieldset>
  );
}

function Choice({ checked, onSelect, icon, title, text, disabled, name, value }: { checked: boolean; onSelect: () => void; icon: ReactNode; title: string; text: string; disabled?: boolean; name: string; value: string }) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer gap-4 rounded-2xl border-2 p-4 transition-colors",
        checked ? "border-forest bg-forest/[0.04]" : "border-ink/10 hover:border-ink/25",
        disabled && "cursor-not-allowed opacity-55 hover:border-ink/10",
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={onSelect} className="sr-only" />
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", checked ? "bg-forest text-paper" : "bg-linen text-forest")}>{icon}</span>
      <span className="min-w-0">
        <span className="block font-medium">{title}</span>
        <span className="mt-0.5 block text-[0.83rem] leading-relaxed text-ink-soft">{text}</span>
      </span>
      {checked ? (
        <span className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full bg-forest text-paper">
          <Check className="size-3" strokeWidth={3} />
        </span>
      ) : null}
    </label>
  );
}

export function CheckoutForm({ demoOrdersAllowed }: { demoOrdersAllowed: boolean }) {
  const router = useRouter();
  const { lines, subtotal, count } = useCart();
  const [form, setForm] = useState<Form>({ fullName: "", email: "", phone: "", deliveryMode: "retrait", address: "", city: "", notes: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [placed, setPlaced] = useState(false);
  const hydrated = useHydrated();
  const field = (k: keyof Form) => ({
    id: `o-${k}`,
    value: form[k],
    "aria-invalid": !!errors[k],
    "aria-describedby": `o-${k}-error`,
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value })),
  });

  if (!hydrated || placed) return <Loading />;
  if (!lines.length && !pending) {
    return (
      <div className="mx-auto mt-10 max-w-lg rounded-[1.75rem] bg-blanc">
        <EmptyCart />
      </div>
    );
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);
    const honeypot = (e.currentTarget.elements.namedItem("company_website") as HTMLInputElement | null)?.value ?? "";
    const input = { ...form, paymentMethod: "a_la_livraison" as const, items: lines.map((l) => ({ slug: l.slug, qty: l.qty })) };
    const parsed = orderSchema.safeParse(input);
    if (!parsed.success) {
      const fe = z.flattenError(parsed.error).fieldErrors as Record<string, string[] | undefined>;
      setErrors(Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v?.[0]])) as Errors);
      document.getElementById(`o-${Object.keys(fe)[0]}`)?.focus();
      return;
    }
    setErrors({});
    startTransition(async () => {
      const res = await placeOrder(input, honeypot);
      if (!res.ok) {
        setServerError(res.error);
        setErrors(Object.fromEntries(Object.entries(res.fieldErrors ?? {}).map(([k, v]) => [k, v?.[0]])) as Errors);
        return;
      }
      try {
        sessionStorage.setItem(RECEIPT_KEY, JSON.stringify(res.data));
      } catch {
        /* ignore */
      }
      setPlaced(true);
      router.push("/commande/confirmation");
      cart.clear();
    });
  };

  const delivery = form.deliveryMode === "livraison";

  return (
    <form onSubmit={onSubmit} noValidate className="relative mt-10 grid gap-10 lg:grid-cols-12">
      <Honeypot />
      <div className="space-y-6 lg:col-span-7">
        <div>
          <h1 className="text-title">Finaliser la commande</h1>
          <p className="mt-3 text-ink-soft">Trois étapes, sans création de compte. Notre équipe vous rappelle pour confirmer.</p>
        </div>

        <Step n={1} title="Vos coordonnées">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label htmlFor="o-fullName" required>
                Nom complet
              </Label>
              <Input autoComplete="name" {...field("fullName")} />
              <FieldError id="o-fullName-error" message={errors.fullName} />
            </div>
            <div>
              <Label htmlFor="o-phone" required>
                Téléphone
              </Label>
              <Input type="tel" autoComplete="tel" placeholder="+224 6XX XX XX XX" {...field("phone")} />
              <FieldError id="o-phone-error" message={errors.phone} />
            </div>
            <div>
              <Label htmlFor="o-email" required>
                E-mail
              </Label>
              <Input type="email" autoComplete="email" {...field("email")} />
              <FieldError id="o-email-error" message={errors.email} />
            </div>
          </div>
        </Step>

        <Step n={2} title="Retrait ou livraison">
          <div className="grid gap-3 sm:grid-cols-2">
            <Choice
              name="deliveryMode"
              value="retrait"
              checked={!delivery}
              onSelect={() => setForm((f) => ({ ...f, deliveryMode: "retrait" }))}
              icon={<Store className="size-5" />}
              title="Retrait"
              text="Nous vous prévenons dès que la commande est prête."
            />
            <Choice
              name="deliveryMode"
              value="livraison"
              checked={delivery}
              onSelect={() => setForm((f) => ({ ...f, deliveryMode: "livraison" }))}
              icon={<Bike className="size-5" />}
              title="Livraison"
              text="Zone, délai et frais confirmés par téléphone."
            />
          </div>
          {delivery ? (
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              <div className="md:col-span-2">
                <Label htmlFor="o-address" required>
                  Adresse
                </Label>
                <Input autoComplete="street-address" placeholder="Rue, repère, bâtiment…" {...field("address")} />
                <FieldError id="o-address-error" message={errors.address} />
              </div>
              <div>
                <Label htmlFor="o-city" required>
                  Ville / quartier
                </Label>
                <Input autoComplete="address-level2" {...field("city")} />
                <FieldError id="o-city-error" message={errors.city} />
              </div>
            </div>
          ) : null}
          <div className="mt-6">
            <Label htmlFor="o-notes">Précisions (facultatif)</Label>
            <Textarea className="min-h-24" placeholder="Teinte souhaitée, horaires de passage…" {...field("notes")} />
            <FieldError id="o-notes-error" message={errors.notes} />
          </div>
        </Step>

        <Step n={3} title="Paiement">
          <div className="grid gap-3">
            <Choice name="payment" value="a_la_livraison" checked onSelect={() => undefined} icon={<HandCoins className="size-5" />} title="À la réception" text="Espèces ou Mobile Money au retrait ou à la livraison, après confirmation." />
            <Choice name="payment" value="mobile_money" checked={false} disabled onSelect={() => undefined} icon={<Smartphone className="size-5" />} title="Mobile Money en ligne — bientôt" text="Le paiement en ligne sera proposé prochainement." />
          </div>
        </Step>
      </div>

      {/* summary */}
      <aside className="lg:col-span-5">
        <div className="rounded-[1.75rem] bg-linen p-6 md:p-8 lg:sticky lg:top-28">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-2xl">Votre commande</p>
            <Link href="/panier" className="text-sm font-medium text-forest hover:underline">
              Modifier
            </Link>
          </div>
          <ul className="mt-6 max-h-80 space-y-4 overflow-y-auto pr-1">
            {lines.map((l) => (
              <li key={l.slug} className="flex items-center gap-4">
                <div className="relative">
                  <CartThumb src={l.image} alt="" className="size-16" />
                  <span className="absolute -right-1.5 -top-1.5 flex min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[0.68rem] font-bold leading-5 text-paper">{l.qty}</span>
                </div>
                <span className="min-w-0 flex-1 text-[0.92rem] leading-snug">{l.title}</span>
                <span className="text-[0.92rem] tabular-nums">{formatGnf(l.qty * l.priceGnf)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-3 border-t border-ink/10 pt-5 text-[0.95rem]">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Articles ({count})</dt>
              <dd className="tabular-nums">{formatGnf(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">{delivery ? "Livraison" : "Retrait"}</dt>
              <dd>{delivery ? "Confirmée par téléphone" : "Gratuit"}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-ink/10 pt-4">
              <dt className="font-medium">Total</dt>
              <dd className="font-display text-3xl tabular-nums">{formatGnf(subtotal)}</dd>
            </div>
          </dl>
          {!demoOrdersAllowed ? (
            <p className="mt-5 rounded-2xl bg-paper px-4 py-3 text-[0.82rem] text-ink-soft">
              Si votre panier contient des produits de démonstration, la commande sera refusée : la boutique en ligne ouvre prochainement.
            </p>
          ) : null}
          {serverError ? (
            <p role="alert" className="mt-5 flex gap-2 rounded-2xl bg-[#b5483a]/10 px-4 py-3 text-sm font-medium text-[#8d3328]">
              <CircleAlert className="size-4 shrink-0 translate-y-0.5" /> {serverError}
            </p>
          ) : null}
          <button type="submit" disabled={pending} className={buttonClass("accent", "lg", "mt-6 w-full")}>
            {pending ? <LoaderCircle className="size-5 animate-spin" /> : <Lock className="size-4" />}
            {pending ? "Envoi en cours…" : "Confirmer la commande"}
          </button>
          <p className="mt-3 text-center text-[0.75rem] text-ink-soft">Aucun paiement maintenant. Vos données servent uniquement au traitement de la commande.</p>
        </div>
      </aside>
    </form>
  );
}

// ------------------------------------------------------------------ /commande/confirmation
const noop = () => () => {};
function readReceipt(): string | null {
  try {
    return sessionStorage.getItem(RECEIPT_KEY);
  } catch {
    return null;
  }
}

export function OrderConfirmation() {
  const raw = useSyncExternalStore(noop, readReceipt, () => null);
  const receipt = raw ? (JSON.parse(raw) as OrderReceipt) : null;

  if (!receipt) {
    return (
      <div className="mx-auto max-w-xl text-center">
        <h1 className="text-title">Commande</h1>
        <p className="mt-4 text-ink-soft">Aucune commande récente sur cet appareil.</p>
        <Link href="/boutique" className={buttonClass("primary", "md", "mt-8")}>
          Retour à la boutique
        </Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center">
        <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-forest text-sun">
          <PartyPopper className="size-9" strokeWidth={1.5} />
        </span>
        <h1 className="mt-8 text-title">Merci, commande reçue !</h1>
        <p className="mx-auto mt-4 max-w-lg text-lg text-ink-soft">
          Notre équipe vous appelle pour confirmer la disponibilité et organiser {receipt.deliveryMode === "livraison" ? "la livraison" : "le retrait"}. Un
          récapitulatif vous a été envoyé par e-mail.
        </p>
        {receipt.demo ? <p className="mx-auto mt-4 inline-block rounded-full bg-sun px-4 py-1.5 text-sm font-medium">Commande de démonstration (mode local)</p> : null}
      </div>
      <div className="mt-12 overflow-hidden rounded-[2rem] bg-blanc shadow-[0_1px_2px_rgb(27_36_32/0.04),0_30px_60px_-40px_rgb(27_36_32/0.35)]">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-forest-deep px-8 py-6 text-paper">
          <div>
            <p className="eyebrow text-paper/60">Numéro de commande</p>
            <p className="mt-1 font-display text-3xl tracking-wide">{receipt.orderNumber}</p>
          </div>
          <p className="text-sm text-paper/70">Conservez ce numéro pour toute question.</p>
        </div>
        <ul className="divide-y divide-ink/8 px-8">
          {receipt.items.map((i) => (
            <li key={i.title} className="flex justify-between gap-4 py-4 text-[0.95rem]">
              <span>
                <span className="font-medium tabular-nums">{i.qty} ×</span> {i.title}
              </span>
              <span className="tabular-nums">{formatGnf(i.qty * i.unitPrice)}</span>
            </li>
          ))}
        </ul>
        <div className="flex items-baseline justify-between border-t border-ink/8 bg-linen/60 px-8 py-5">
          <span className="font-medium">Total à régler à la réception</span>
          <span className="font-display text-3xl tabular-nums">{formatGnf(receipt.totalGnf)}</span>
        </div>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/boutique" className={buttonClass("primary", "lg")}>
          Continuer mes achats
        </Link>
        <Link href="/" className={buttonClass("outline", "lg")}>
          Retour à l’accueil
        </Link>
      </div>
    </div>
  );
}
