import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, MousePointerClick, PhoneCall, Rocket } from "lucide-react";
import { getTrainings, getUpcomingSessions } from "@/lib/data/public";
import { Breadcrumbs } from "@/components/site/page-hero";
import { CtaBand } from "@/components/site/cta-band";
import { CourseCard, CourseImage, formatDay } from "@/components/training/course-card";
import { Eyebrow } from "@/components/ui/section";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Formations",
  description: "Formations en architecture (AutoCAD, SketchUp, Revit/BIM), peinture bâtiment et décorative, arts graphiques et entrepreneuriat créatif.",
  alternates: { canonical: "/formations" },
};

const steps = [
  { icon: MousePointerClick, title: "Préinscrivez-vous", text: "Choisissez un parcours et laissez vos coordonnées : deux minutes, sans engagement." },
  { icon: PhoneCall, title: "Nous vous rappelons", text: "Dates, tarif, modalités et prérequis : nous répondons à vos questions." },
  { icon: Rocket, title: "Vous démarrez", text: "Votre inscription confirmée, vous rejoignez la prochaine session." },
];

export default async function FormationsPage() {
  const [trainings, sessions] = await Promise.all([getTrainings(), getUpcomingSessions()]);
  const nextOf = (slug: string) => sessions.find((s) => s.trainingSlug === slug);
  const totalModules = trainings.reduce((n, t) => n + t.modules.length, 0);
  const [a, b] = trainings;

  return (
    <>
      {/* ---------------------------------------------------------- hero */}
      <section className="relative overflow-hidden bg-forest-deep text-paper">
        <div aria-hidden className="blueprint-dark absolute inset-0" />
        <div aria-hidden className="absolute -right-40 -top-40 size-[36rem] rounded-full bg-forest-soft/40 blur-3xl" />
        <div className="container-archi relative pb-20 pt-10 md:pb-28 md:pt-12">
          <Breadcrumbs items={[{ href: "/formations", label: "Formations" }]} tone="dark" />
          <div className="mt-12 grid items-center gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Eyebrow index="04" className="text-sun">
                Formation
              </Eyebrow>
              <h1 className="mt-6 text-display">
                Apprendre un métier, <em className="font-normal italic text-sun">par la pratique.</em>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-paper/75">
                Architecture et outils numériques, peinture, arts graphiques, entrepreneuriat : des parcours concrets, adossés aux métiers que
                nous exerçons chaque jour.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href="#parcours" className={buttonClass("accent", "lg")}>
                  Voir les parcours
                </a>
                <Link href="/devis?pole=formation" className={buttonClass("outline-light", "lg")}>
                  Former une équipe
                </Link>
              </div>
              <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-4 border-t border-paper/12 pt-8">
                <div>
                  <dt className="text-[0.8rem] text-paper/60">Parcours</dt>
                  <dd className="font-display text-4xl">{trainings.length}</dd>
                </div>
                <div>
                  <dt className="text-[0.8rem] text-paper/60">Modules au programme</dt>
                  <dd className="font-display text-4xl">{totalModules}</dd>
                </div>
                <div>
                  <dt className="text-[0.8rem] text-paper/60">Préinscription</dt>
                  <dd className="font-display text-4xl">En ligne</dd>
                </div>
              </dl>
            </div>
            <div className="relative hidden h-[32rem] lg:col-span-6 lg:block">
              {a ? <CourseImage training={a} priority sizes="30vw" className="absolute right-0 top-0 h-[22rem] w-[72%] rounded-[2rem] shadow-2xl" /> : null}
              {b ? <CourseImage training={b} sizes="25vw" className="absolute bottom-0 left-0 h-[17rem] w-[55%] rounded-[2rem] border-[6px] border-forest-deep shadow-2xl" /> : null}
              <div className="glass absolute bottom-16 right-6 max-w-[15rem] rounded-2xl p-4 text-sm">
                <p className="font-medium">Préinscriptions ouvertes</p>
                <p className="mt-1 text-paper/70">Soyez informé en priorité des prochaines sessions.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- themes */}
      <nav aria-label="Thématiques" className="border-b border-ink/8 bg-paper">
        <ul className="container-archi flex gap-2 overflow-x-auto py-4 [scrollbar-width:none]">
          {trainings.map((t) => (
            <li key={t.slug} className="shrink-0">
              <Link href={`/formations/${t.slug}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/12 bg-blanc px-4 text-[0.88rem] font-medium hover:border-forest hover:text-forest">
                {t.theme}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* ---------------------------------------------------------- courses */}
      <section id="parcours" aria-labelledby="parcours-title" className="bg-paper py-20 md:py-28">
        <div className="container-archi">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow>Catalogue</Eyebrow>
              <h2 id="parcours-title" className="mt-4 text-title">
                Nos parcours
              </h2>
            </div>
            <p className="max-w-md text-ink-soft">Chaque parcours détaille son programme, son public et ce que vous saurez faire à la fin.</p>
          </div>
          <ul className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {trainings.map((t, i) => (
              <li key={t.slug}>
                <CourseCard training={t} next={nextOf(t.slug)} priority={i < 2} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------------------- how it works */}
      <section aria-labelledby="steps-title" className="bg-linen py-20 md:py-28">
        <div className="container-archi">
          <Eyebrow>Comment ça marche</Eyebrow>
          <h2 id="steps-title" className="mt-4 max-w-2xl text-title">
            De la préinscription au premier cours.
          </h2>
          <ol className="mt-14 grid gap-5 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative rounded-[1.75rem] bg-paper p-8">
                <span aria-hidden className="absolute right-6 top-4 font-display text-7xl text-ink/[0.06]">
                  {i + 1}
                </span>
                <span className="flex size-12 items-center justify-center rounded-full bg-forest text-sun">
                  <Icon className="size-5" />
                </span>
                <p className="mt-6 font-display text-2xl">{title}</p>
                <p className="mt-2 leading-relaxed text-ink-soft">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------------------------------------------------- sessions */}
      <section aria-labelledby="sessions-title" className="bg-paper py-20 md:py-28">
        <div className="container-archi grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Calendrier</Eyebrow>
            <h2 id="sessions-title" className="mt-4 text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight">
              Prochaines sessions
            </h2>
            <p className="mt-4 text-ink-soft">Les dates sont publiées dès qu’elles sont arrêtées. Préinscrit, vous êtes prévenu en premier.</p>
          </div>
          <div className="lg:col-span-8">
            {sessions.length ? (
              <ul className="divide-y divide-ink/8 rounded-[1.75rem] bg-blanc px-6 md:px-8">
                {sessions.slice(0, 8).map((s) => {
                  const t = trainings.find((x) => x.slug === s.trainingSlug);
                  return (
                    <li key={s.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-5">
                      <span className="flex w-20 flex-col items-center rounded-2xl bg-linen py-2 text-center">
                        <span className="font-display text-2xl leading-none">{formatDay(s.startsOn, { day: "numeric" })}</span>
                        <span className="text-[0.72rem] uppercase tracking-wider text-ink-soft">{formatDay(s.startsOn, { month: "short" })}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <Link href={`/formations/${s.trainingSlug}`} className="font-medium hover:text-forest">
                          {t?.title ?? s.trainingSlug}
                        </Link>
                        <span className="mt-1 flex flex-wrap gap-x-4 text-[0.82rem] text-ink-soft">
                          {s.location ? (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="size-3.5" /> {s.location}
                            </span>
                          ) : null}
                          {s.schedule ? <span>{s.schedule}</span> : null}
                          {s.seatsLeft != null ? <span>{s.seatsLeft ? `${s.seatsLeft} place${s.seatsLeft > 1 ? "s" : ""} restante${s.seatsLeft > 1 ? "s" : ""}` : "Complet"}</span> : null}
                        </span>
                      </span>
                      <Link href={`/formations/${s.trainingSlug}#preinscription`} className="inline-flex items-center gap-1.5 text-sm font-medium text-forest">
                        Se préinscrire <ArrowUpRight className="size-4" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex flex-col items-start gap-5 rounded-[1.75rem] border border-dashed border-ink/20 p-8 sm:flex-row sm:items-center">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-linen text-forest">
                  <CalendarDays className="size-6" strokeWidth={1.5} />
                </span>
                <div className="flex-1">
                  <p className="font-display text-2xl">Calendrier en préparation</p>
                  <p className="mt-1 text-ink-soft">Préinscrivez-vous à un parcours : nous vous communiquons les dates dès leur publication.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <CtaBand
        title="Former vos équipes ?"
        text="Entreprises et organisations : décrivez vos besoins, nous construisons une formation adaptée à vos métiers."
        devisHref="/devis?pole=formation"
      />
    </>
  );
}
