import Link from "next/link";
import { ArrowUpRight, Quote } from "lucide-react";
import { site } from "@/content/site";
import { poles, valueChain, workProcess } from "@/content/poles";
import { trainings } from "@/content/trainings";
import { shopCategories } from "@/content/shop";
import { getNews, getProjects, getTestimonials } from "@/lib/data/public";
import { HeroDrawing, Illustration } from "@/components/illustrations";
import { LinkButton, TextLink } from "@/components/ui/button";
import { Eyebrow, Section, SectionHeader } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { NewsCard, ProjectCard } from "@/components/site/cards";
import { CtaBand } from "@/components/site/cta-band";
import { pad2 } from "@/lib/utils";

export default async function HomePage() {
  const [projects, news, testimonials] = await Promise.all([getProjects(), getNews(), getTestimonials()]);
  const featured = projects.slice(0, 3);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.legalName,
    url: site.url,
    description: site.description,
    slogan: site.signature,
    address: { "@type": "PostalAddress", addressLocality: "Conakry", addressCountry: "GN" },
    ...(site.contact.phone ? { telephone: site.contact.phone } : {}),
    ...(site.contact.email ? { email: site.contact.email } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }} />

      {/* ---------------------------------------------------------- HERO */}
      <section className="blueprint relative overflow-hidden bg-ivoire">
        <div className="container-archi grid-editorial md:min-h-[min(calc(100dvh-5rem),56rem)] items-center gap-y-10 pb-16 pt-12 md:pb-24">
          <div className="col-span-4 md:col-span-7">
            <Eyebrow className="text-encre">Architecture · BTP · Design · Arts graphiques · Formation · Commerce</Eyebrow>
            <h1 className="mt-8 text-display">
              De l’idée à la réalisation, <em className="text-terracotta not-italic md:italic">nous donnons forme</em> à vos ambitions.
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-charbon-soft">{site.description}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <LinkButton href="/devis" size="lg">
                Demander un devis
              </LinkButton>
              <LinkButton href="/expertises" variant="outline" size="lg">
                Découvrir nos expertises
              </LinkButton>
            </div>
          </div>
          <div className="col-span-4 md:col-span-5">
            <HeroDrawing className="mx-auto w-full max-w-sm text-charbon/80 md:max-w-xl" />
          </div>
        </div>
        <div className="border-t border-charbon/10">
          <ul className="container-archi grid grid-cols-2 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-encre md:grid-cols-5">
            {poles.map((p) => (
              <li key={p.slug} className="border-charbon/10 py-5 pr-4 md:border-r md:last:border-r-0 md:[&:not(:first-child)]:pl-6">
                <Link href={`/expertises/${p.slug}`} className="hover:text-terracotta">
                  <span className="text-terracotta">{p.number}</span> {p.shortTitle}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------------------- ENTREPRISE */}
      <Section labelledBy="entreprise-title">
        <div className="grid-editorial gap-y-10">
          <div className="col-span-4 md:col-span-5">
            <Eyebrow index="01">L’entreprise</Eyebrow>
            <h2 id="entreprise-title" className="mt-6 text-title">
              Une entreprise multidisciplinaire, un seul interlocuteur.
            </h2>
          </div>
          <div className="col-span-4 md:col-span-6 md:col-start-7">
            <p className="text-xl leading-relaxed">
              ARCHI-DESIGN GUINÉE réunit l’architecture, le BTP, l’aménagement intérieur, les arts graphiques, la formation
              professionnelle et le commerce général. Nous accompagnons nos clients de la réflexion initiale à la réalisation, en
              coordonnant des métiers complémentaires.
            </p>
            <p className="mt-6 leading-relaxed text-charbon-soft">{site.mission}</p>
            <div className="mt-8">
              <TextLink href="/a-propos">Découvrir notre histoire et nos valeurs</TextLink>
            </div>
          </div>
        </div>
      </Section>

      {/* ---------------------------------------------------------- PÔLES */}
      <section aria-labelledby="poles-title" className="blueprint-dark bg-charbon py-20 text-ivoire md:py-28 lg:py-32">
        <div className="container-archi">
          <SectionHeader
            index="02"
            eyebrow="Nos expertises"
            id="poles-title"
            title="Cinq pôles, une même exigence."
            intro="Chaque pôle a ses métiers, ses outils et ses équipes. Ensemble, ils couvrent toute la chaîne de valeur d’un projet."
          />
          <ol className="border-t border-ivoire/15">
            {poles.map((p, i) => (
              <Reveal as="li" key={p.slug} delay={i * 0.05} className="border-b border-ivoire/15">
                <Link
                  href={`/expertises/${p.slug}`}
                  className="group grid-editorial items-center gap-y-3 py-8 transition-colors hover:bg-ivoire/[0.03] md:py-10"
                >
                  <span className="col-span-1 font-display text-2xl text-terracotta-light md:text-3xl">{p.number}</span>
                  <span className="col-span-3 md:col-span-5">
                    <span className="block font-display text-[clamp(1.6rem,1.1rem+2vw,2.75rem)] leading-tight transition-colors group-hover:text-sable">
                      {p.title}
                    </span>
                  </span>
                  <span className="col-span-4 text-sm leading-relaxed text-ivoire/65 md:col-span-4">
                    {p.services.map((s) => s.title).join(" · ")}
                  </span>
                  <span className="col-span-4 hidden items-center justify-end gap-6 md:col-span-2 md:flex">
                    <Illustration name={p.illustration} className="h-20 w-28 text-ivoire/55 transition-colors duration-500 group-hover:text-terracotta-light" />
                    <ArrowUpRight aria-hidden className="size-6 shrink-0 text-ivoire/50 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-ivoire" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------------------------------------------------- RÉALISATIONS */}
      <Section labelledBy="realisations-title">
        <SectionHeader
          index="03"
          eyebrow="Réalisations"
          id="realisations-title"
          title="Projets sélectionnés"
          intro={
            featured.some((p) => p.demo)
              ? "Les fiches ci-dessous sont des exemples de présentation, en attendant la publication de nos réalisations."
              : "Architecture, intérieurs, peinture, mobilier, arts graphiques : un aperçu de nos projets."
          }
          action={<TextLink href="/realisations">Tout le portfolio</TextLink>}
        />
        <div className="grid-editorial gap-y-14">
          <ul className="col-span-4 space-y-14 md:col-span-7 md:space-y-20">
            {featured.filter((_, i) => i !== 1).map((p, i) => (
              <Reveal as="li" key={p.slug}>
                <ProjectCard project={p} aspect={i === 0 ? "aspect-[4/3]" : "aspect-[16/10]"} />
              </Reveal>
            ))}
          </ul>
          {featured[1] ? (
            <ul className="col-span-4 md:col-span-5 md:pt-40">
              <Reveal as="li">
                <ProjectCard project={featured[1]} aspect="aspect-[4/5]" />
              </Reveal>
            </ul>
          ) : null}
        </div>
      </Section>

      {/* ---------------------------------------------------------- SOLUTIONS INTÉGRÉES */}
      <Section tone="sable" labelledBy="solutions-title">
        <SectionHeader
          index="04"
          eyebrow="Solutions intégrées"
          id="solutions-title"
          title="Plusieurs métiers, coordonnés pour vous."
          intro="Un interlocuteur capable de coordonner plusieurs besoins complémentaires, de la conception à la livraison."
          action={<TextLink href="/expertises/solutions-integrees">Le pôle Solutions intégrées</TextLink>}
        />
        <ol className="grid grid-cols-2 gap-px bg-charbon/10 sm:grid-cols-4">
          {valueChain.map((step, i) => (
            <li key={step} className="flex min-h-36 flex-col justify-between bg-ivoire-deep p-5">
              <span className="font-display text-3xl text-terracotta">{pad2(i + 1)}</span>
              <span className="text-sm font-semibold leading-snug">{step}</span>
            </li>
          ))}
        </ol>

        <div className="mt-20 grid-editorial gap-y-8">
          <div className="col-span-4 md:col-span-3">
            <Eyebrow>Notre méthode</Eyebrow>
            <p className="mt-4 font-display text-3xl leading-tight">Cinq étapes, partagées avec vous.</p>
          </div>
          <ol className="col-span-4 grid gap-8 sm:grid-cols-2 md:col-span-8 md:col-start-5 lg:grid-cols-5">
            {workProcess.map((s, i) => (
              <li key={s.title} className="border-t-2 border-charbon pt-4">
                <span className="eyebrow text-terracotta">Étape {i + 1}</span>
                <p className="mt-2 font-display text-xl">{s.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-charbon-soft">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* ---------------------------------------------------------- CHIFFRES & VALEURS */}
      <Section labelledBy="valeurs-title">
        {site.keyFigures.length ? (
          <dl className="mb-20 grid grid-cols-2 gap-8 border-y border-charbon/15 py-12 md:grid-cols-4">
            {site.keyFigures.map((f) => (
              <div key={f.label} className="flex flex-col-reverse">
                <dt className="mt-2 text-sm text-encre">{f.label}</dt>
                <dd className="font-display text-5xl text-terracotta">{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <SectionHeader index="05" eyebrow="Engagements" id="valeurs-title" title="Ce qui guide notre travail." />
        <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {site.values.map((v, i) => (
            <Reveal as="li" key={v.title} delay={i * 0.06} className="border-t border-charbon/15 pt-6">
              <span className="font-display text-4xl text-olive">{pad2(i + 1)}</span>
              <h3 className="mt-4 text-2xl">{v.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-charbon-soft">{v.text}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* ---------------------------------------------------------- FORMATIONS / BOUTIQUE */}
      <Section tone="white" labelledBy="academie-title">
        <div className="grid-editorial gap-y-16">
          <div className="col-span-4 md:col-span-6">
            <Eyebrow index="06">Formation</Eyebrow>
            <h2 id="academie-title" className="mt-6 text-title">
              Transmettre nos métiers.
            </h2>
            <ul className="mt-10 border-t border-charbon/15">
              {trainings.map((t) => (
                <li key={t.slug} className="border-b border-charbon/15">
                  <Link href={`/formations#${t.slug}`} className="group flex items-center justify-between gap-4 py-5">
                    <span>
                      <span className="block font-display text-xl group-hover:text-terracotta-deep">{t.title}</span>
                      <span className="mt-1 block text-sm text-encre">{t.summary}</span>
                    </span>
                    <ArrowUpRight aria-hidden className="size-5 shrink-0 text-charbon/40 group-hover:text-terracotta" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <TextLink href="/formations">Toutes les formations</TextLink>
            </div>
          </div>
          <div className="col-span-4 md:col-span-5 md:col-start-8">
            <Eyebrow index="07">Commerce général</Eyebrow>
            <h2 className="mt-6 text-title">Nos gammes de produits.</h2>
            <ul className="mt-10 grid gap-px bg-charbon/10">
              {shopCategories.map((c) => (
                <li key={c.slug} className="bg-blanc p-6">
                  <p className="font-display text-xl">{c.title}</p>
                  <p className="mt-2 text-sm text-encre">{c.items.join(" · ")}</p>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <TextLink href="/boutique">Voir la boutique</TextLink>
            </div>
          </div>
        </div>
      </Section>

      {/* ---------------------------------------------------------- TÉMOIGNAGES (authentiques uniquement) */}
      {testimonials.length ? (
        <section aria-labelledby="temoignages-title" className="bg-olive py-20 text-ivoire md:py-28">
          <div className="container-archi">
            <Eyebrow index="08" className="text-ivoire/80">
              Témoignages
            </Eyebrow>
            <h2 id="temoignages-title" className="sr-only">
              Témoignages clients
            </h2>
            <ul className="mt-12 grid gap-12 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <li key={t.id}>
                  <figure>
                    <Quote aria-hidden className="size-8 text-sable" />
                    <blockquote className="mt-4 font-display text-2xl leading-snug">{t.content}</blockquote>
                    <figcaption className="mt-6 text-sm">
                      <span className="font-bold">{t.authorName}</span>
                      {t.authorRole ? <span className="text-ivoire/70"> — {t.authorRole}</span> : null}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------- ACTUALITÉS */}
      <Section labelledBy="actus-title">
        <SectionHeader
          index={testimonials.length ? "09" : "08"}
          eyebrow="Actualités & conseils"
          id="actus-title"
          title="Le journal"
          action={<TextLink href="/actualites">Tous les articles</TextLink>}
        />
        <ul className="grid gap-x-8 gap-y-12 md:grid-cols-3">
          {news.slice(0, 3).map((post) => (
            <li key={post.slug}>
              <NewsCard post={post} />
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand />
    </>
  );
}
