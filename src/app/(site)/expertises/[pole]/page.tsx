import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPole, poles, valueChain } from "@/content/poles";
import { getProjects } from "@/lib/data/public";
import { PageHero } from "@/components/site/page-hero";
import { CtaBand } from "@/components/site/cta-band";
import { ProjectCard, ServiceCard } from "@/components/site/cards";
import { LinkButton, TextLink } from "@/components/ui/button";
import { Eyebrow, Section, SectionHeader } from "@/components/ui/section";
import { pad2 } from "@/lib/utils";

export function generateStaticParams() {
  return poles.map((p) => ({ pole: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/expertises/[pole]">): Promise<Metadata> {
  const { pole: slug } = await params;
  const pole = getPole(slug);
  if (!pole) return {};
  return {
    title: pole.title,
    description: pole.intro,
    alternates: { canonical: `/expertises/${pole.slug}` },
  };
}

export default function PolePage({ params }: PageProps<"/expertises/[pole]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-ivoire" />}>
      <PoleContent params={params} />
    </Suspense>
  );
}

async function PoleContent({ params }: Pick<PageProps<"/expertises/[pole]">, "params">) {
  const { pole: slug } = await params;
  const pole = getPole(slug);
  if (!pole) notFound();

  const categories = new Set(pole.services.flatMap((s) => s.projectCategories));
  const related = (await getProjects()).filter((p) => categories.has(p.category)).slice(0, 3);
  const integrated = pole.slug === "solutions-integrees";

  return (
    <>
      <PageHero
        eyebrow="Pôle d’expertise"
        index={pole.number}
        title={pole.title}
        intro={pole.intro}
        crumbs={[
          { href: "/expertises", label: "Nos expertises" },
          { href: `/expertises/${pole.slug}`, label: pole.shortTitle },
        ]}
        illustration={pole.illustration}
        caption={`PL. ${pole.number} — ${pole.shortTitle}`}
        tone={pole.tone}
        strip={pole.services.map((s) => ({ label: s.title, href: `/expertises/${pole.slug}/${s.slug}` }))}
        stripLabel={`Prestations — ${pole.shortTitle}`}
      >
        <LinkButton href={`/devis?pole=${pole.slug}`} size="lg" variant={pole.tone === "terracotta" ? "dark" : "primary"}>
          Demander un devis
        </LinkButton>
      </PageHero>

      {integrated ? (
        <Section tone="sable" labelledBy="chaine-title">
          <SectionHeader
            eyebrow="La chaîne de valeur"
            id="chaine-title"
            title="Un interlocuteur capable de coordonner plusieurs besoins complémentaires."
          />
          <ol className="flex flex-col gap-px bg-charbon/10 md:flex-row">
            {valueChain.map((step, i) => (
              <li key={step} className="flex flex-1 flex-col justify-between gap-6 bg-ivoire-deep p-5 md:min-h-48">
                <span className="font-display text-3xl text-terracotta">{pad2(i + 1)}</span>
                <span className="text-sm font-semibold leading-snug">{step}</span>
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      <Section labelledBy="prestations-title">
        <SectionHeader
          eyebrow={integrated ? "Parcours" : "Prestations"}
          id="prestations-title"
          title={integrated ? "Des parcours coordonnés." : "Nos prestations"}
          intro={`${pole.services.length} prestations détaillées : description, avantages, méthode et prestations complémentaires.`}
        />
        <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {pole.services.map((s, i) => (
            <li key={s.slug}>
              <ServiceCard pole={pole} service={s} index={i} />
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="white" labelledBy="fonctions-title">
        <div className="grid-editorial gap-y-8">
          <div className="col-span-4 md:col-span-5">
            <Eyebrow>Pour ce pôle</Eyebrow>
            <h2 id="fonctions-title" className="mt-6 text-title">
              {pole.tagline}
            </h2>
          </div>
          <ul className="col-span-4 grid self-end border-t border-charbon/15 sm:grid-cols-2 sm:gap-x-8 md:col-span-6 md:col-start-7">
            {pole.features.map((f) => (
              <li key={f} className="flex items-center gap-3 border-b border-charbon/15 py-4 text-sm font-semibold">
                <span aria-hidden className="size-1.5 shrink-0 bg-terracotta" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {related.length ? (
        <Section labelledBy="projets-title">
          <SectionHeader
            eyebrow="Réalisations associées"
            id="projets-title"
            title="Projets"
            action={<TextLink href="/realisations">Tout le portfolio</TextLink>}
          />
          <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <CtaBand title={`Un projet en ${pole.shortTitle.toLowerCase()} ?`} devisHref={`/devis?pole=${pole.slug}`} />
    </>
  );
}
