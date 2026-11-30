import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { allServices, getService, resolveServiceRef } from "@/content/poles";
import { serviceImage } from "@/content/imagery";
import { getProjects } from "@/lib/data/public";
import { PageHero } from "@/components/site/page-hero";
import { CtaBand } from "@/components/site/cta-band";
import { ProjectCard } from "@/components/site/cards";
import { LinkButton } from "@/components/ui/button";
import { Eyebrow, Section, SectionHeader } from "@/components/ui/section";
import { pad2 } from "@/lib/utils";

type Props = PageProps<"/expertises/[pole]/[service]">;

export function generateStaticParams() {
  return allServices().map(({ pole, service }) => ({ pole: pole.slug, service: service.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pole, service } = await params;
  const found = getService(pole, service);
  if (!found) return {};
  return {
    title: `${found.service.title} — ${found.pole.shortTitle}`,
    description: found.service.summary,
    alternates: { canonical: `/expertises/${pole}/${service}` },
  };
}

export default function ServicePage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-paper" />}>
      <ServiceContent params={params} />
    </Suspense>
  );
}

async function ServiceContent({ params }: Pick<Props, "params">) {
  const { pole: poleSlug, service: serviceSlug } = await params;
  const found = getService(poleSlug, serviceSlug);
  if (!found) notFound();
  const { pole, service } = found;

  const related = service.projectCategories.length
    ? (await getProjects()).filter((p) => service.projectCategories.includes(p.category)).slice(0, 3)
    : [];
  const complementary = service.complementary.map(resolveServiceRef).filter((x) => x !== undefined);
  const devisHref = `/devis?pole=${pole.slug}&service=${service.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    serviceType: pole.title,
    provider: { "@type": "Organization", name: "ARCHI-DESIGN GUINÉE SARL" },
    areaServed: { "@type": "Country", name: "Guinée" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero
        eyebrow={pole.shortTitle}
        index={pole.number}
        title={service.title}
        intro={service.summary}
        crumbs={[
          { href: "/expertises", label: "Nos expertises" },
          { href: `/expertises/${pole.slug}`, label: pole.shortTitle },
          { href: `/expertises/${pole.slug}/${service.slug}`, label: service.title },
        ]}
        photo={serviceImage(pole.slug, service.slug)}
        caption={`${pole.number}.${pole.services.indexOf(service) + 1} · ${service.title}`}
        tone={pole.tone}
        strip={service.methods.map((m) => ({ label: m.title, href: "#methode-title" }))}
        stripLabel="Notre méthode"
      >
        <LinkButton href={devisHref} size="lg" variant="accent">
          Demander un devis
        </LinkButton>
      </PageHero>

      <Section labelledBy="description-title">
        <div className="grid-editorial gap-y-12">
          <div className="col-span-4 md:col-span-6">
            <Eyebrow index="01">Description</Eyebrow>
            <h2 id="description-title" className="sr-only">
              Description
            </h2>
            <div className="mt-8 space-y-6 text-lg leading-relaxed">
              {service.description.map((p, i) => (
                <p key={i} className={i ? "text-ink-soft" : undefined}>
                  {p}
                </p>
              ))}
            </div>
          </div>
          <aside className="col-span-4 md:col-span-4 md:col-start-9" aria-label="Périmètre de la prestation">
            <div className="bg-linen p-6 md:p-8">
              <p className="eyebrow text-forest">Périmètre</p>
              <ul className="mt-5 space-y-3">
                {service.scope.map((s) => (
                  <li key={s} className="flex items-start gap-3 text-sm font-semibold">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-forest-soft" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Section>

      <Section tone="dark" className="blueprint-dark" labelledBy="avantages-title">
        <SectionHeader index="02" eyebrow="Avantages" id="avantages-title" title="Ce que vous y gagnez." />
        <ul className="grid gap-x-8 gap-y-12 md:grid-cols-3">
          {service.benefits.map((b, i) => (
            <li key={b.title} className="border-t border-paper/20 pt-6">
              <span className="font-display text-4xl text-sun">{pad2(i + 1)}</span>
              <h3 className="mt-4 text-2xl">{b.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-paper/70">{b.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="methode-title">
        <SectionHeader index="03" eyebrow="Méthode" id="methode-title" className="scroll-mt-28" title="Comment nous travaillons." />
        <ol className="relative grid gap-10 md:grid-cols-4 md:gap-8">
          <span aria-hidden className="absolute left-0 right-0 top-[1.15rem] hidden h-px bg-ink/15 md:block" />
          {service.methods.map((m, i) => (
            <li key={m.title} className="relative">
              <span className="relative flex size-9 items-center justify-center bg-forest text-sm font-bold text-paper">{i + 1}</span>
              <h3 className="mt-5 text-2xl">{m.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{m.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {related.length ? (
        <Section tone="white" labelledBy="projets-title">
          <SectionHeader index="04" eyebrow="Projets associés" id="projets-title" title="Réalisations" />
          <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {complementary.length ? (
        <Section tone="sable" labelledBy="complementaires-title">
          <SectionHeader
            index={related.length ? "05" : "04"}
            eyebrow="Prestations complémentaires"
            id="complementaires-title"
            title="Pour aller plus loin."
          />
          <ul className={`grid gap-px bg-ink/10 ${complementary.length >= 3 ? "md:grid-cols-3" : complementary.length === 2 ? "md:grid-cols-2" : ""}`}>
            {complementary.map(({ pole: p, service: s }) => (
              <li key={`${p.slug}/${s.slug}`} className="bg-linen">
                <Link href={`/expertises/${p.slug}/${s.slug}`} className="group flex h-full flex-col p-6 transition-colors hover:bg-paper md:p-8">
                  <span className="eyebrow text-forest">{p.shortTitle}</span>
                  <span className="mt-3 font-display text-2xl">{s.title}</span>
                  <span className="mt-2 text-sm text-ink-soft">{s.summary}</span>
                  <ArrowUpRight aria-hidden className="mt-6 size-5 text-ink/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <CtaBand title={`Votre projet : ${service.title.toLowerCase()}.`} devisHref={devisHref} />
    </>
  );
}
