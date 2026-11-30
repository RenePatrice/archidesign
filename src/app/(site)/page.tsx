import Link from "next/link";
import { ArrowUpRight, Droplets, Layers, Leaf, Quote, Sun, Wind } from "lucide-react";
import { site } from "@/content/site";
import { poles, workProcess } from "@/content/poles";
import { poleImage, type ImageKey } from "@/content/imagery";
import { trainings } from "@/content/trainings";
import { shopCategories } from "@/content/shop";
import { getNews, getProjects, getTestimonials } from "@/lib/data/public";
import { Illustration } from "@/components/illustrations";
import { HomeHero } from "@/components/home/hero";
import { TextLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Eyebrow, Section, SectionHeader } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { NewsCard, ProjectCard } from "@/components/site/cards";
import { CtaBand } from "@/components/site/cta-band";
import { cn, pad2 } from "@/lib/utils";

const journeyImages: ImageKey[] = ["plans", "materials", "office", "construction", "living"];

const bento = [
  "lg:col-span-7 lg:row-span-2",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-6",
  "lg:col-span-6",
];

const climate = [
  { icon: Sun, title: "Protection solaire", text: "Débords de toiture, brise-soleil et façades orientées pour garder la fraîcheur." },
  { icon: Wind, title: "Ventilation naturelle", text: "Des ouvertures traversantes qui évacuent chaleur et humidité, sans bruit de climatiseur." },
  { icon: Layers, title: "Matériaux locaux", text: "Pierre latéritique, bois, enduits à la chaux : ce qui vient d’ici vieillit bien ici." },
  { icon: Droplets, title: "Gestion de l’eau", text: "Toitures, pentes et drainage pensés pour les grandes pluies, récupération possible." },
];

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
    address: { "@type": "PostalAddress", addressCountry: "GN" },
    ...(site.contact.phone ? { telephone: site.contact.phone } : {}),
    ...(site.contact.email ? { email: site.contact.email } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }} />

      <HomeHero />

      {/* ---------------------------------------------------------- L’ENTREPRISE */}
      <section aria-labelledby="entreprise-title" className="bg-paper py-24 md:py-36">
        <div className="container-archi">
          <div className="mx-auto max-w-5xl text-center">
            <Eyebrow className="justify-center">L’entreprise</Eyebrow>
            <h2 id="entreprise-title" className="mt-6 font-display text-[clamp(2.2rem,1.4rem+3.2vw,4.5rem)] font-medium leading-[1.04]">
              Des espaces où l’on <em className="text-forest">vit bien</em>, pensés avec le climat, construits avec soin, et{" "}
              <em className="text-clay-deep">habillés jusqu’au dernier détail</em>.
            </h2>
            <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-ink-soft">
              ARCHI-DESIGN GUINÉE réunit l’architecture, le BTP, l’aménagement intérieur, les arts graphiques, la formation et le commerce général.
              Un seul interlocuteur coordonne tous les métiers, de la première esquisse à la remise des clés.
            </p>
          </div>

          <div className="mt-16 grid gap-5 md:mt-24 md:grid-cols-12">
            <Reveal className="md:col-span-7">
              <Photo name="living" className="aspect-[4/3] rounded-[2rem]" sizes="(min-width: 768px) 58vw, 100vw" />
            </Reveal>
            <div className="flex flex-col gap-5 md:col-span-5">
              <Reveal>
                <Photo name="materials" className="aspect-[4/3] rounded-[2rem] md:aspect-[5/4]" sizes="(min-width: 768px) 40vw, 100vw" />
              </Reveal>
              <div className="card-soft flex flex-1 flex-col justify-between p-8">
                <ul className="flex flex-wrap gap-2">
                  {site.values.map((v) => (
                    <li key={v.title} className="rounded-full bg-linen px-4 py-2 text-[0.85rem] font-medium">
                      {v.title}
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <TextLink href="/a-propos">Notre vision et nos valeurs</TextLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- PÔLES */}
      <section aria-labelledby="poles-title" className="bg-linen py-24 md:py-32">
        <div className="container-archi">
          <SectionHeader
            eyebrow="Nos expertises"
            id="poles-title"
            title="Cinq pôles, une maison commune."
            intro="Chaque pôle a ses métiers, ses ateliers et ses équipes. Ensemble, ils couvrent tout ce dont un projet a besoin."
            action={<TextLink href="/expertises">Toutes les expertises</TextLink>}
          />
          <ul className="grid auto-rows-[22rem] gap-4 sm:grid-cols-2 lg:auto-rows-[19rem] lg:grid-cols-12">
            {poles.map((p, i) => (
              <li key={p.slug} className={cn(i === 0 && "sm:col-span-2 sm:row-span-2", bento[i])}>
                <Link href={`/expertises/${p.slug}`} className="group relative flex h-full flex-col justify-end overflow-hidden rounded-[2rem] p-6 text-paper md:p-8">
                  <Photo name={poleImage[p.slug]} className="tile-img absolute inset-0" tag={false} sizes="(min-width: 1024px) 50vw, 100vw" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
                  <div className="relative">
                    <span className="font-display text-xl text-sun">{p.number}</span>
                    <h3 className={cn("mt-1 leading-[1.02]", i === 0 ? "text-[clamp(2.2rem,1.6rem+2vw,3.5rem)]" : "text-[2rem]")}>{p.title}</h3>
                    <p className="mt-3 max-w-xl text-[0.9rem] leading-relaxed text-paper/80">{p.services.map((s) => s.title).join(" · ")}</p>
                  </div>
                  <span className="glass absolute right-5 top-5 flex size-11 items-center justify-center rounded-full transition-colors group-hover:bg-paper group-hover:text-ink">
                    <ArrowUpRight aria-hidden className="size-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------------------- PARCOURS */}
      <Section labelledBy="parcours-title">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <Eyebrow>Notre méthode</Eyebrow>
              <h2 id="parcours-title" className="mt-5 text-title">
                De l’esquisse à la remise des clés.
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">
                Cinq étapes claires, partagées avec vous. À chacune, un interlocuteur, des décisions prises ensemble, et aucune surprise.
              </p>
              <div className="mt-10">
                <TextLink href="/expertises/solutions-integrees">Le pôle Solutions intégrées</TextLink>
              </div>
            </div>
          </div>
          <ol className="space-y-6 lg:col-span-7">
            {workProcess.map((s, i) => (
              <Reveal as="li" key={s.title} className="card-soft grid overflow-hidden sm:grid-cols-5">
                <Photo name={journeyImages[i]} className="aspect-[16/10] sm:col-span-2 sm:aspect-auto" sizes="(min-width: 640px) 25vw, 100vw" />
                <div className="p-7 sm:col-span-3 sm:p-8">
                  <span className="font-display text-4xl text-clay">{pad2(i + 1)}</span>
                  <h3 className="mt-2 text-3xl">{s.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </Section>

      {/* ---------------------------------------------------------- CLIMAT */}
      <section aria-labelledby="climat-title" className="relative overflow-hidden bg-forest-deep py-24 text-paper md:py-32">
        <div aria-hidden className="absolute -right-32 -top-32 size-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(227_162_59/0.22),transparent)]" />
        <div className="container-archi relative">
          <div className="grid items-center gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Eyebrow className="text-sun">
                <Leaf aria-hidden className="size-4" /> Construire avec le climat
              </Eyebrow>
              <h2 id="climat-title" className="mt-5 text-title">
                Plus frais, plus sobres, plus durables.
              </h2>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper/75">
                Sous le soleil et les pluies de Guinée, un bon bâtiment commence par l’orientation, l’ombre et l’air qui circule. C’est là que tout se joue,
                dès l’esquisse.
              </p>
            </div>
            <div className="lg:col-span-6">
              <Illustration name="climate" title="Coupe bioclimatique : protection solaire, ventilation traversante, végétation" className="w-full text-paper/80" />
            </div>
          </div>
          <ul className="mt-16 grid gap-px overflow-hidden rounded-[2rem] bg-paper/10 sm:grid-cols-2 lg:grid-cols-4">
            {climate.map(({ icon: Icon, title, text }) => (
              <li key={title} className="bg-forest-deep p-7">
                <span className="flex size-11 items-center justify-center rounded-full bg-sun/15 text-sun">
                  <Icon aria-hidden className="size-5" />
                </span>
                <h3 className="mt-5 text-2xl">{title}</h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-paper/70">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------------------- RÉALISATIONS */}
      <Section labelledBy="realisations-title">
        <SectionHeader
          eyebrow="Réalisations"
          id="realisations-title"
          title="Projets récents"
          intro={
            featured.some((p) => p.demo)
              ? "Fiches de présentation en attendant la publication de nos réalisations : elles sont marquées « Exemple »."
              : "Architecture, intérieurs, peinture, mobilier et arts graphiques : un aperçu de notre travail."
          }
          action={<TextLink href="/realisations">Tout le portfolio</TextLink>}
        />
        <ul className="grid gap-x-6 gap-y-14 md:grid-cols-3">
          {featured.map((p, i) => (
            <Reveal as="li" key={p.slug} className={cn(i === 1 && "md:mt-16")}>
              <ProjectCard project={p} aspect="aspect-[4/5]" />
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* ---------------------------------------------------------- FORMATION & BOUTIQUE */}
      <section aria-label="Formations et boutique" className="bg-paper pb-24 md:pb-32">
        <div className="container-archi grid gap-5 md:grid-cols-2">
          {[
            {
              href: "/formations",
              image: "pole-formation" as ImageKey,
              eyebrow: "Formation",
              title: "Apprendre nos métiers",
              items: trainings.map((t) => t.title),
              cta: "Voir les formations",
            },
            {
              href: "/boutique",
              image: "pole-commerce" as ImageKey,
              eyebrow: "Commerce général",
              title: "Nos gammes de produits",
              items: shopCategories.map((c) => c.title),
              cta: "Voir la boutique",
            },
          ].map((b) => (
            <Link key={b.href} href={b.href} className="group relative flex min-h-[30rem] flex-col justify-end overflow-hidden rounded-[2rem] p-8 text-paper md:p-10">
              <Photo name={b.image} className="tile-img absolute inset-0" tag={false} sizes="(min-width: 768px) 50vw, 100vw" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent" />
              <div className="relative">
                <p className="eyebrow text-sun">{b.eyebrow}</p>
                <h2 className="mt-3 text-[clamp(2.2rem,1.6rem+2vw,3.4rem)] leading-none">{b.title}</h2>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {b.items.map((it) => (
                    <li key={it} className="glass rounded-full px-3 py-1.5 text-[0.82rem]">
                      {it}
                    </li>
                  ))}
                </ul>
                <span className="mt-7 inline-flex items-center gap-2 font-medium text-sun">
                  {b.cta} <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- TÉMOIGNAGES (authentiques uniquement) */}
      {testimonials.length ? (
        <Section tone="sable" labelledBy="temoignages-title">
          <SectionHeader eyebrow="Témoignages" id="temoignages-title" title="Ils nous ont confié leur projet." />
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.slice(0, 3).map((t) => (
              <li key={t.id} className="card-soft p-8">
                <figure>
                  <Quote aria-hidden className="size-7 text-sun" />
                  <blockquote className="mt-4 font-display text-[1.6rem] leading-snug">{t.content}</blockquote>
                  <figcaption className="mt-6 text-sm">
                    <span className="font-semibold">{t.authorName}</span>
                    {t.authorRole ? <span className="text-ink-soft"> — {t.authorRole}</span> : null}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {/* ---------------------------------------------------------- JOURNAL */}
      <Section tone="sable" labelledBy="actus-title">
        <SectionHeader eyebrow="Actualités & conseils" id="actus-title" title="Le journal" action={<TextLink href="/actualites">Tous les articles</TextLink>} />
        <ul className="grid gap-5 md:grid-cols-3">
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
