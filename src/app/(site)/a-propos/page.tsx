import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Compass, Gem, Layers, Leaf, Sprout, Sun, Wind, Droplets, Zap, Trees, Mountain } from "lucide-react";
import { site } from "@/content/site";
import { environmentalCommitments, professions, strategicAxes } from "@/content/about";
import { poles, workProcess } from "@/content/poles";
import { poleImage } from "@/content/imagery";
import { Breadcrumbs } from "@/components/site/page-hero";
import { CtaBand } from "@/components/site/cta-band";
import { Photo } from "@/components/ui/photo";
import { Eyebrow } from "@/components/ui/section";
import { LinkButton } from "@/components/ui/button";
import { pad2 } from "@/lib/utils";

export const metadata: Metadata = {
  title: "À propos",
  description: `${site.name} : vision, mission, valeurs, objectifs stratégiques et engagements environnementaux.`,
  alternates: { canonical: "/a-propos" },
};

const valueIcons = [Gem, Compass, Layers, Leaf];
const commitmentIcons = [Sun, Wind, Sun, Mountain, Droplets, Zap, Trees];

export default function AboutPage() {
  const services = poles.reduce((n, p) => n + p.services.length, 0);
  return (
    <>
      {/* ---------------------------------------------------------- hero */}
      <section className="relative overflow-hidden bg-linen">
        <div className="container-archi pb-16 pt-10 md:pb-24 md:pt-12">
          <Breadcrumbs items={[{ href: "/a-propos", label: "À propos" }]} />
          <div className="mt-10 grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Eyebrow>À propos</Eyebrow>
              <h1 className="mt-6 text-display">
                Un seul interlocuteur, <em className="font-normal italic text-forest">de l’idée</em> à la réalisation.
              </h1>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-soft">
                {site.legalName} réunit l’architecture, le BTP, l’aménagement intérieur, les arts graphiques, la formation et le commerce
                général. Des métiers complémentaires, coordonnés autour de chaque client.
              </p>
              <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
                <div>
                  <dt className="text-sm text-ink-soft">Pôles d’activité</dt>
                  <dd className="font-display text-5xl text-forest">{poles.length}</dd>
                </div>
                <div>
                  <dt className="text-sm text-ink-soft">Prestations</dt>
                  <dd className="font-display text-5xl text-forest">{services}</dd>
                </div>
                <div>
                  <dt className="text-sm text-ink-soft">Interlocuteur</dt>
                  <dd className="font-display text-5xl text-forest">1</dd>
                </div>
              </dl>
            </div>
            <div className="relative grid h-[30rem] grid-cols-5 grid-rows-6 gap-3 sm:h-[36rem] sm:gap-4 lg:col-span-6">
              <Photo name="pole-architecture" priority className="col-span-3 row-span-4 rounded-[2rem]" sizes="(min-width: 1024px) 30vw, 60vw" />
              <Photo name="painting" className="col-span-2 row-span-3 rounded-[2rem]" sizes="20vw" tag={false} />
              <Photo name="furniture" className="col-span-2 row-span-3 rounded-[2rem]" sizes="20vw" tag={false} />
              <Photo name="plans" className="col-span-3 row-span-2 rounded-[2rem]" sizes="30vw" tag={false} />
              <div className="glass-light absolute bottom-6 left-6 hidden max-w-[16rem] rounded-2xl p-4 text-sm shadow-xl sm:block">
                <p className="font-display text-lg leading-tight">« {site.positioning} »</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- story */}
      <section aria-labelledby="story-title" className="bg-paper py-20 md:py-28">
        <div className="container-archi grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow index="01">Notre approche</Eyebrow>
            <h2 id="story-title" className="mt-5 text-title">
              Des métiers qui se parlent.
            </h2>
          </div>
          <div className="space-y-6 text-lg leading-relaxed lg:col-span-6 lg:col-start-7">
            <p>
              Nous accompagnons particuliers, entreprises et institutions en coordonnant conception architecturale, construction, design
              intérieur, mobilier, peinture, signalétique, impression et communication visuelle.
            </p>
            <p className="text-ink-soft">
              Vous n’avez pas à multiplier les interlocuteurs : le projet garde sa cohérence, du premier croquis aux dernières finitions.
            </p>
            {site.history ? <p className="text-ink-soft">{site.history}</p> : null}
          </div>
        </div>

        <ol className="container-archi mt-16 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {workProcess.map((s, i) => (
            <li key={s.title} className="relative rounded-[1.5rem] bg-linen p-6">
              <span className="font-display text-sm text-forest">{pad2(i + 1)}</span>
              <p className="mt-6 font-display text-2xl">{s.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.text}</p>
              {i < workProcess.length - 1 ? <span aria-hidden className="absolute -right-2 top-1/2 z-10 hidden size-4 -translate-y-1/2 rotate-45 bg-linen lg:block" /> : null}
            </li>
          ))}
        </ol>
      </section>

      {/* ---------------------------------------------------------- poles */}
      <section aria-labelledby="poles-title" className="bg-paper pb-20 md:pb-28">
        <div className="container-archi">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow index="02">Nos pôles</Eyebrow>
              <h2 id="poles-title" className="mt-5 text-title">
                Cinq univers, une équipe.
              </h2>
            </div>
            <Link href="/expertises" className="inline-flex items-center gap-2 font-medium text-forest hover:underline">
              Toutes nos expertises <ArrowUpRight className="size-4" />
            </Link>
          </div>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {poles.map((p) => (
              <li key={p.slug}>
                <Link href={`/expertises/${p.slug}`} className="group relative block aspect-[3/4] overflow-hidden rounded-[1.75rem] lg:aspect-[3/5]">
                  <Photo name={poleImage[p.slug] ?? "living"} className="absolute inset-0" imgClassName="tile-img" sizes="(min-width: 1024px) 20vw, 50vw" tag={false} />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-5 text-paper">
                    <span className="font-display text-sm text-sun">{p.number}</span>
                    <span className="mt-1 block font-display text-2xl leading-tight">{p.shortTitle}</span>
                    <span className="mt-2 block text-sm text-paper/75">{p.tagline}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------------------- vision / mission */}
      <section aria-labelledby="vision-title" className="bg-paper px-3 md:px-5">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-forest-deep text-paper">
          <Photo name="courtyard" className="absolute inset-0 opacity-45" sizes="100vw" tag={false} />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-forest-deep via-forest-deep/80 to-forest-deep/40" />
          <div className="container-archi relative grid gap-6 py-20 md:py-28 lg:grid-cols-2">
            <h2 id="vision-title" className="sr-only">
              Vision et mission
            </h2>
            <div className="glass rounded-[1.75rem] p-8 md:p-10">
              <p className="eyebrow text-sun">Vision</p>
              <p className="mt-6 font-display text-[clamp(1.4rem,1.1rem+1vw,2rem)] leading-snug">{site.vision}</p>
            </div>
            <div className="glass rounded-[1.75rem] p-8 md:p-10">
              <p className="eyebrow text-sun">Mission</p>
              <p className="mt-6 text-lg leading-relaxed text-paper/90">{site.mission}</p>
              <p className="mt-8 border-t border-paper/15 pt-6 font-display text-xl italic text-paper/80">« {site.signature} »</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- values */}
      <section aria-labelledby="values-title" className="bg-paper py-20 md:py-28">
        <div className="container-archi">
          <Eyebrow index="03">Valeurs</Eyebrow>
          <h2 id="values-title" className="mt-5 max-w-3xl text-title">
            Ce qui guide chaque projet.
          </h2>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {site.values.map((v, i) => {
              const Icon = valueIcons[i % valueIcons.length];
              return (
                <li key={v.title} className="card-soft p-7">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-forest/8 text-forest">
                    <Icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-8 text-2xl">{v.title}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{v.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------------------- axes */}
      <section aria-labelledby="axes-title" className="bg-linen py-20 md:py-28">
        <div className="container-archi grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Eyebrow index="04">Objectifs stratégiques</Eyebrow>
              <h2 id="axes-title" className="mt-5 text-title">
                Sept axes pour grandir.
              </h2>
              <p className="mt-5 text-ink-soft">Les orientations qui structurent notre développement, en Guinée puis dans la sous-région.</p>
            </div>
          </div>
          <ol className="grid gap-3 lg:col-span-8">
            {strategicAxes.map((a, i) => (
              <li key={a.title} className="group grid gap-x-6 gap-y-2 rounded-[1.5rem] bg-paper p-6 transition-colors hover:bg-blanc sm:grid-cols-[4rem_1fr] md:p-7">
                <span className="font-display text-4xl text-clay">{pad2(i + 1)}</span>
                <div>
                  <h3 className="text-2xl">{a.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{a.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------------------------------------------------- team */}
      <section aria-labelledby="team-title" className="bg-paper py-20 md:py-28">
        <div className="container-archi grid items-center gap-12 lg:grid-cols-2">
          <Photo name="office" className="aspect-[4/3] rounded-[2rem]" sizes="(min-width: 1024px) 45vw, 100vw" />
          <div>
            <Eyebrow index="05">Équipe et compétences</Eyebrow>
            <h2 id="team-title" className="mt-5 text-title">
              {site.team.length ? "L’équipe" : "Des métiers réunis."}
            </h2>
            <p className="mt-5 text-lg text-ink-soft">Nos projets mobilisent des profils complémentaires, coordonnés autour de chaque client.</p>
            {site.team.length ? (
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                {site.team.map((m) => (
                  <li key={m.name} className="rounded-2xl bg-linen p-5">
                    <p className="font-display text-xl">{m.name}</p>
                    <p className="mt-1 text-sm text-ink-soft">{m.role}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="mt-8 flex flex-wrap gap-2.5">
                {professions.map((p) => (
                  <li key={p} className="rounded-full border border-ink/12 bg-blanc px-5 py-2.5 font-display text-lg">
                    {p}
                  </li>
                ))}
              </ul>
            )}
            <LinkButton href="/contact" variant="outline" className="mt-10">
              Travailler avec nous
            </LinkButton>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- environment */}
      <section aria-labelledby="env-title" className="bg-paper pb-20 md:pb-28">
        <div className="container-archi">
          <div className="overflow-hidden rounded-[2.25rem] bg-sage/25">
            <div className="grid lg:grid-cols-2">
              <div className="p-8 md:p-14">
                <Eyebrow index="06">Engagements environnementaux</Eyebrow>
                <h2 id="env-title" className="mt-5 text-title">
                  Construire avec le climat.
                </h2>
                <p className="mt-5 max-w-lg text-lg text-ink-soft">
                  Faire d’ARCHI-DESIGN GUINÉE une référence en architecture, construction, design et solutions créatives en Afrique de l’Ouest —
                  en respectant le climat et les ressources locales.
                </p>
                <ul className="mt-10 grid gap-3 sm:grid-cols-2">
                  {environmentalCommitments.map((c, i) => {
                    const Icon = commitmentIcons[i] ?? Sprout;
                    return (
                      <li key={c} className="flex items-center gap-3 rounded-2xl bg-paper/80 px-4 py-3 text-[0.95rem] font-medium">
                        <Icon className="size-5 shrink-0 text-forest" strokeWidth={1.75} />
                        {c}
                      </li>
                    );
                  })}
                </ul>
              </div>
              <Photo name="courtyard" className="min-h-80 lg:min-h-full" sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
