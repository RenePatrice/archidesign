import type { Metadata } from "next";
import { site } from "@/content/site";
import { environmentalCommitments, professions, strategicAxes } from "@/content/about";
import { PageHero } from "@/components/site/page-hero";
import { CtaBand } from "@/components/site/cta-band";
import { Eyebrow, Section, SectionHeader } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { Illustration } from "@/components/illustrations";
import { pad2 } from "@/lib/utils";

export const metadata: Metadata = {
  title: "À propos",
  description: `${site.name} : vision, mission, valeurs, objectifs stratégiques et engagements environnementaux.`,
  alternates: { canonical: "/a-propos" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="À propos"
        title={
          <>
            Donner forme <span className="text-terracotta">aux ambitions</span> de nos clients.
          </>
        }
        intro="ARCHI-DESIGN GUINÉE SARL est une entreprise multidisciplinaire active dans l’architecture, le BTP, l’aménagement intérieur, les métiers artistiques et graphiques, les prestations de services, la formation professionnelle et le commerce général."
        crumbs={[{ href: "/a-propos", label: "À propos" }]}
        illustration="facade"
        caption="PL. — Élévation"
        strip={[
          { label: "Présentation", href: "#presentation-title" },
          { label: "Vision & mission", href: "#vision-title" },
          { label: "Valeurs", href: "#valeurs-title" },
          { label: "Objectifs", href: "#axes-title" },
          { label: "Équipe", href: "#equipe-title" },
          { label: "Engagements", href: "#engagements-title" },
        ]}
        stripLabel="Sur cette page"
      />

      <Section labelledBy="presentation-title">
        <div className="grid-editorial gap-y-10">
          <div className="col-span-4 md:col-span-5">
            <Eyebrow index="01">Présentation</Eyebrow>
            <h2 id="presentation-title" className="mt-6 text-title">
              De la réflexion initiale à la réalisation.
            </h2>
          </div>
          <div className="col-span-4 space-y-6 text-lg leading-relaxed md:col-span-6 md:col-start-7">
            <p>
              Nous accompagnons particuliers, entreprises et institutions en coordonnant des métiers complémentaires : conception
              architecturale, construction, design intérieur, mobilier, peinture, signalétique, impression et communication visuelle.
            </p>
            <p className="text-charbon-soft">
              Cette approche intégrée évite à nos clients de multiplier les interlocuteurs et garantit la cohérence d’un projet, du premier
              croquis aux dernières finitions.
            </p>
            {site.history ? <p className="text-charbon-soft">{site.history}</p> : null}
          </div>
        </div>
      </Section>

      <section aria-labelledby="vision-title" className="blueprint-dark bg-charbon py-20 text-ivoire md:py-28">
        <div className="container-archi grid-editorial gap-y-16">
          <div className="col-span-4 md:col-span-6">
            <Eyebrow index="02" className="text-sable">
              Vision
            </Eyebrow>
            <h2 id="vision-title" className="sr-only">
              Vision et mission
            </h2>
            <p className="mt-6 max-w-[34ch] font-display text-[clamp(1.45rem,1.1rem+1.2vw,2.1rem)] leading-snug">« {site.vision} »</p>
          </div>
          <div className="col-span-4 md:col-span-5 md:col-start-8">
            <Eyebrow index="03" className="text-sable">
              Mission
            </Eyebrow>
            <p className="mt-6 text-xl leading-relaxed text-ivoire/85">« {site.mission} »</p>
            <p className="mt-10 border-l-2 border-terracotta pl-5 text-sm leading-relaxed text-ivoire/70">
              Signature de positionnement : <span className="text-ivoire">« {site.positioning} »</span>
            </p>
          </div>
        </div>
      </section>

      <Section labelledBy="valeurs-title">
        <SectionHeader index="04" eyebrow="Valeurs" id="valeurs-title" title="Excellence, créativité, innovation." />
        <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {site.values.map((v, i) => (
            <Reveal as="li" key={v.title} delay={i * 0.05} className="border-t border-charbon/15 pt-6">
              <span className="font-display text-4xl text-olive">{pad2(i + 1)}</span>
              <h3 className="mt-4 text-2xl">{v.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-charbon-soft">{v.text}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section tone="sable" labelledBy="axes-title">
        <SectionHeader
          index="05"
          eyebrow="Objectifs stratégiques"
          id="axes-title"
          title="Sept axes pour grandir."
          intro="Les orientations qui structurent le développement d’ARCHI-DESIGN, en Guinée puis dans la sous-région."
        />
        <ol className="border-t border-charbon/15">
          {strategicAxes.map((a, i) => (
            <li key={a.title} className="grid-editorial gap-y-2 border-b border-charbon/15 py-7">
              <span className="col-span-1 font-display text-2xl text-terracotta">{pad2(i + 1)}</span>
              <h3 className="col-span-3 text-2xl md:col-span-4">{a.title}</h3>
              <p className="col-span-4 leading-relaxed text-charbon-soft md:col-span-6 md:col-start-7">{a.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="equipe-title">
        <SectionHeader
          index="06"
          eyebrow="Équipe et compétences"
          id="equipe-title"
          title={site.team.length ? "L’équipe" : "Des métiers réunis."}
          intro="Nos projets mobilisent des profils complémentaires, coordonnés autour de chaque client."
        />
        {site.team.length ? (
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {site.team.map((m) => (
              <li key={m.name} className="border-t border-charbon/15 pt-5">
                <p className="font-display text-2xl">{m.name}</p>
                <p className="mt-1 text-sm text-encre">{m.role}</p>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="flex flex-wrap gap-3">
            {professions.map((p) => (
              <li key={p} className="border border-charbon/20 px-5 py-3 font-display text-xl">
                {p}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section tone="white" labelledBy="engagements-title">
        <div className="grid-editorial gap-y-12">
          <div className="col-span-4 md:col-span-5">
            <Eyebrow index="07">Engagements environnementaux</Eyebrow>
            <h2 id="engagements-title" className="mt-6 text-title">
              Construire avec le climat, pas contre lui.
            </h2>
            <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {environmentalCommitments.map((c) => (
                <li key={c} className="flex items-center gap-3 text-sm font-semibold">
                  <span aria-hidden className="h-px w-6 bg-olive" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-4 md:col-span-5 md:col-start-8">
            <Illustration name="climate" title="Coupe bioclimatique : débord de toiture, ventilation traversante, végétation" className="w-full text-olive" />
            <Eyebrow className="mt-10">Perspectives</Eyebrow>
            <p className="mt-4 text-lg leading-relaxed text-charbon-soft">
              Faire d’ARCHI-DESIGN GUINÉE une référence professionnelle et digitale en architecture, construction, design et solutions
              créatives en Afrique de l’Ouest.
            </p>
          </div>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
