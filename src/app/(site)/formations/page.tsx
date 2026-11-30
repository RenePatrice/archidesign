import type { Metadata } from "next";
import { trainings } from "@/content/trainings";
import { PageHero } from "@/components/site/page-hero";
import { CtaBand } from "@/components/site/cta-band";
import { LinkButton, TextLink } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { pad2 } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Formations",
  description:
    "Formations en architecture (AutoCAD, SketchUp, Revit/BIM), peinture, arts graphiques et entrepreneuriat créatif.",
  alternates: { canonical: "/formations" },
};

const TBC = "À confirmer";

export default function FormationsPage() {
  return (
    <>
      <PageHero
        eyebrow="Formation et développement des compétences"
        index="04"
        title="Apprendre nos métiers."
        intro="Architecture et outils numériques, peinture, arts graphiques et entrepreneuriat : des parcours ancrés dans la pratique professionnelle. Le calendrier des sessions sera publié prochainement ; préinscrivez-vous pour être informé en priorité."
        crumbs={[{ href: "/formations", label: "Formations" }]}
        photo="pole-formation"
        caption="Apprendre par la pratique"
        tone="forest"
        strip={trainings.map((t) => ({ label: t.title, href: `#${t.slug}` }))}
        stripLabel="Parcours de formation"
      />

      <Section labelledBy="catalogue-title">
        <h2 id="catalogue-title" className="sr-only">
          Catalogue des formations
        </h2>
        <ol className="space-y-6">
          {trainings.map((t, i) => (
            <li key={t.slug} id={t.slug} className="scroll-mt-28">
              <article className="grid-editorial gap-y-8 bg-linen p-6 md:p-12">
                <div className="col-span-4 md:col-span-5">
                  <span className="font-display text-5xl text-forest">{pad2(i + 1)}</span>
                  <h3 className="mt-4 text-title">{t.title}</h3>
                  <p className="mt-4 leading-relaxed text-ink-soft">{t.summary}</p>
                  <p className="mt-6 text-sm">
                    <span className="eyebrow block text-ink-soft">Public</span>
                    <span className="mt-2 block leading-relaxed">{t.audience}</span>
                  </p>
                </div>
                <div className="col-span-4 md:col-span-6 md:col-start-7">
                  <p className="eyebrow text-ink-soft">Programme</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {t.modules.map((m) => (
                      <li key={m} className="bg-paper px-3 py-2 text-sm font-semibold">
                        {m}
                      </li>
                    ))}
                  </ul>
                  <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-ink/15 pt-5 text-sm">
                    <div>
                      <dt className="eyebrow text-ink-soft">Durée</dt>
                      <dd className="mt-2 font-semibold">{t.duration ?? TBC}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow text-ink-soft">Tarif</dt>
                      <dd className="mt-2 font-semibold">{t.price ?? TBC}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow text-ink-soft">Admission</dt>
                      <dd className="mt-2 font-semibold">{t.admission ?? TBC}</dd>
                    </div>
                  </dl>
                  <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                    <LinkButton href={`/devis?pole=formation&service=${t.serviceRef.split("/")[1]}`}>Me préinscrire</LinkButton>
                    <TextLink href={`/expertises/${t.serviceRef}`}>Détail du parcours</TextLink>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </Section>
      <CtaBand
        title="Former vos équipes ?"
        text="Entreprises et organisations : décrivez vos besoins de formation, nous construisons une proposition adaptée."
        devisHref="/devis?pole=formation"
      />
    </>
  );
}
