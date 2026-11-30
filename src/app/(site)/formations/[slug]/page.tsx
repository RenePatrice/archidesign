import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookOpen, CalendarDays, Check, ChevronDown, Clock, GraduationCap, MapPin, MonitorSmartphone, Users, Wallet } from "lucide-react";
import { trainings as staticTrainings } from "@/content/trainings";
import { formatGnf } from "@/content/shop";
import { getTraining, getTrainings, getUpcomingSessions } from "@/lib/data/public";
import { Breadcrumbs } from "@/components/site/page-hero";
import { CourseCard, CourseImage, formatDay } from "@/components/training/course-card";
import { EnrollForm } from "@/components/training/enroll-form";
import { buttonClass } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/section";
import { pad2 } from "@/lib/utils";

type Props = PageProps<"/formations/[slug]">;

const TBC = "Communiqué à la préinscription";

export async function generateStaticParams() {
  const list = await getTrainings();
  return (list.length ? list : staticTrainings).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTraining(slug);
  if (!t) return {};
  return { title: `Formation ${t.title}`, description: t.summary, alternates: { canonical: `/formations/${t.slug}` } };
}

export default function TrainingPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[80vh] bg-forest-deep" />}>
      <TrainingContent params={params} />
    </Suspense>
  );
}

async function TrainingContent({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const training = await getTraining(slug);
  if (!training) notFound();
  const [all, sessions] = await Promise.all([getTrainings(), getUpcomingSessions()]);
  const mine = sessions.filter((s) => s.trainingSlug === training.slug);
  const others = all.filter((t) => t.slug !== training.slug).slice(0, 3);

  const facts = [
    { icon: Clock, label: "Durée", value: training.duration },
    { icon: MonitorSmartphone, label: "Format", value: training.format },
    { icon: GraduationCap, label: "Niveau", value: training.level },
    { icon: Wallet, label: "Tarif", value: training.priceGnf != null ? formatGnf(training.priceGnf) : null },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: training.title,
    description: training.summary,
    provider: { "@type": "Organization", name: "ARCHI-DESIGN GUINÉE" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* ---------------------------------------------------------- hero */}
      <section className="relative overflow-hidden bg-ink text-paper">
        <div aria-hidden className="blueprint-dark absolute inset-0" />
        <div className="container-archi relative pb-14 pt-10 md:pt-12 lg:pb-20">
          <Breadcrumbs
            tone="dark"
            items={[
              { href: "/formations", label: "Formations" },
              { href: `/formations/${training.slug}`, label: training.title },
            ]}
          />
          <div className="mt-10 lg:grid lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <span className="inline-flex rounded-full bg-sun px-3 py-1 text-[0.75rem] font-semibold text-ink">{training.theme}</span>
              <h1 className="mt-5 text-[clamp(2.5rem,1.6rem+3.6vw,4.75rem)] leading-[1]">{training.title}</h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-paper/75 md:text-xl">{training.summary}</p>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[0.9rem] text-paper/80">
                <li className="inline-flex items-center gap-2">
                  <BookOpen className="size-4 text-sun" /> {training.modules.length} modules
                </li>
                {training.outcomes.length ? (
                  <li className="inline-flex items-center gap-2">
                    <Check className="size-4 text-sun" /> {training.outcomes.length} compétences visées
                  </li>
                ) : null}
                <li className="inline-flex items-center gap-2">
                  <CalendarDays className="size-4 text-sun" /> {mine.length ? `Prochaine session : ${formatDay(mine[0].startsOn)}` : "Dates à venir"}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- body */}
      <div className="bg-paper">
        <div className="container-archi pb-24 lg:grid lg:grid-cols-12 lg:gap-14">
          {/* sticky enrolment card (overlaps the hero on desktop) */}
          <aside className="relative z-10 -mt-6 lg:order-2 lg:col-span-5 lg:-mt-80 xl:col-span-4 xl:col-start-9">
            <div className="overflow-hidden rounded-[1.75rem] bg-blanc shadow-[0_2px_4px_rgb(27_36_32/0.06),0_40px_80px_-40px_rgb(27_36_32/0.55)] lg:sticky lg:top-28">
              <CourseImage training={training} priority sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[16/10]" />
              <div className="p-6 md:p-7">
                <p className="font-display text-3xl">{training.priceGnf != null ? formatGnf(training.priceGnf) : "Tarif sur demande"}</p>
                <a href="#preinscription" className={buttonClass("accent", "lg", "mt-5 w-full")}>
                  Me préinscrire
                </a>
                <p className="mt-3 text-center text-[0.78rem] text-ink-soft">Sans engagement — nous vous rappelons.</p>
                <p className="mt-6 text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-ink-soft">Informations pratiques</p>
                <dl className="mt-3 space-y-3 text-[0.9rem]">
                  {facts.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-3">
                      <Icon className="mt-0.5 size-4 shrink-0 text-forest" />
                      <dt className="w-16 shrink-0 text-ink-soft">{label}</dt>
                      <dd className={value ? "font-medium" : "text-ink-soft italic"}>{value ?? TBC}</dd>
                    </div>
                  ))}
                  {training.admission ? (
                    <div className="flex items-start gap-3">
                      <Users className="mt-0.5 size-4 shrink-0 text-forest" />
                      <dt className="w-16 shrink-0 text-ink-soft">Admission</dt>
                      <dd className="font-medium">{training.admission}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </div>
          </aside>

          <div className="pt-12 lg:order-1 lg:col-span-7 lg:pt-16">
            {/* outcomes */}
            {training.outcomes.length ? (
              <section aria-labelledby="learn-title" className="rounded-[1.75rem] border border-ink/10 bg-blanc p-6 md:p-8">
                <h2 id="learn-title" className="text-3xl">
                  Ce que vous apprendrez
                </h2>
                <ul className="mt-6 grid gap-x-8 gap-y-3.5 md:grid-cols-2">
                  {training.outcomes.map((o) => (
                    <li key={o} className="flex gap-3 text-[0.95rem] leading-relaxed">
                      <Check className="mt-1 size-4 shrink-0 text-forest" strokeWidth={2.5} />
                      {o}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* curriculum */}
            <section aria-labelledby="program-title" className="mt-14">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 id="program-title" className="text-3xl">
                  Programme
                </h2>
                <p className="text-sm text-ink-soft">{training.modules.length} modules</p>
              </div>
              <ol className="mt-6 overflow-hidden rounded-[1.5rem] border border-ink/10 bg-blanc">
                {training.modules.map((m, i) => (
                  <li key={m.title} className="border-b border-ink/8 last:border-0">
                    <details className="group/m" open={i === 0}>
                      <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 transition-colors hover:bg-linen/50 md:px-6 [&::-webkit-details-marker]:hidden">
                        <span className="font-display text-lg text-forest tabular-nums">{pad2(i + 1)}</span>
                        <span className="flex-1 font-medium">{m.title}</span>
                        <ChevronDown className="size-4 text-ink-soft transition-transform group-open/m:rotate-180" />
                      </summary>
                      {m.description ? <p className="px-5 pb-5 pl-[3.6rem] text-[0.92rem] leading-relaxed text-ink-soft md:px-6 md:pl-[3.85rem]">{m.description}</p> : null}
                    </details>
                  </li>
                ))}
              </ol>
            </section>

            {/* requirements + audience */}
            <div className="mt-14 grid gap-10 md:grid-cols-2">
              {training.requirements.length ? (
                <section aria-labelledby="req-title">
                  <h2 id="req-title" className="text-2xl">
                    Prérequis
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {training.requirements.map((r) => (
                      <li key={r} className="flex gap-3 text-[0.95rem] leading-relaxed text-ink-soft">
                        <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-sun" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              {training.audience ? (
                <section aria-labelledby="aud-title">
                  <h2 id="aud-title" className="text-2xl">
                    Pour qui ?
                  </h2>
                  <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-soft">{training.audience}</p>
                </section>
              ) : null}
            </div>

            {/* description */}
            <section aria-labelledby="desc-title" className="mt-14">
              <h2 id="desc-title" className="text-2xl">
                Description
              </h2>
              <p className="prose-archi mt-4 whitespace-pre-line">{training.description}</p>
            </section>

            {/* sessions */}
            <section aria-labelledby="sess-title" className="mt-14">
              <h2 id="sess-title" className="text-2xl">
                Sessions
              </h2>
              {mine.length ? (
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {mine.map((s) => (
                    <li key={s.id} className="rounded-2xl border border-ink/10 bg-blanc p-5">
                      <p className="font-display text-xl">
                        {formatDay(s.startsOn)}
                        {s.endsOn ? ` → ${formatDay(s.endsOn)}` : ""}
                      </p>
                      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.85rem] text-ink-soft">
                        {s.location ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5" /> {s.location}
                          </span>
                        ) : null}
                        {s.schedule ? <span>{s.schedule}</span> : null}
                        {s.seatsLeft != null ? <span className="font-medium text-forest">{s.seatsLeft ? `${s.seatsLeft} place(s) restante(s)` : "Complet"}</span> : null}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-2xl bg-linen px-5 py-4 text-[0.95rem] text-ink-soft">
                  Les prochaines dates ne sont pas encore publiées. Préinscrivez-vous : vous serez prévenu en priorité.
                </p>
              )}
            </section>

            {/* enrolment */}
            <section id="preinscription" aria-labelledby="enroll-title" className="mt-16 scroll-mt-28">
              <Eyebrow>Préinscription</Eyebrow>
              <h2 id="enroll-title" className="mb-6 mt-3 text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight">
                Réservez votre place.
              </h2>
              <EnrollForm
                trainingSlug={training.slug}
                trainingTitle={training.title}
                sessions={mine.map((s) => ({ id: s.id, label: `${formatDay(s.startsOn)}${s.location ? ` — ${s.location}` : ""}` }))}
              />
            </section>
          </div>
        </div>
      </div>

      {others.length ? (
        <section aria-labelledby="others-title" className="bg-linen py-20 md:py-24">
          <div className="container-archi">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="others-title" className="text-[clamp(2rem,1.5rem+2vw,3rem)]">
                Autres parcours
              </h2>
              <Link href="/formations" className="font-medium text-forest hover:underline">
                Tout le catalogue
              </Link>
            </div>
            <ul className="mt-10 grid gap-6 md:grid-cols-3">
              {others.map((t) => (
                <li key={t.slug}>
                  <CourseCard training={t} next={sessions.find((s) => s.trainingSlug === t.slug)} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* mobile sticky CTA */}
      <div className="glass-light fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-3 rounded-full py-2 pl-5 pr-2 shadow-xl lg:hidden">
        <span className="truncate text-sm font-medium">{training.title}</span>
        <a href="#preinscription" className={buttonClass("accent", "sm", "shrink-0")}>
          Me préinscrire
        </a>
      </div>
    </>
  );
}
