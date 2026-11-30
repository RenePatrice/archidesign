import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { demoProjects, categoryLabel } from "@/content/projects";
import { getProject, getProjects } from "@/lib/data/public";
import { Breadcrumbs } from "@/components/site/page-hero";
import { ProjectCard, ProjectVisual } from "@/components/site/cards";
import { BeforeAfter } from "@/components/site/before-after";
import { RichText } from "@/components/site/rich-text";
import { CtaBand } from "@/components/site/cta-band";
import { DemoBadge, Eyebrow, Section, SectionHeader } from "@/components/ui/section";
import { TextLink } from "@/components/ui/button";

type Props = PageProps<"/realisations/[slug]">;

export async function generateStaticParams() {
  const projects = await getProjects();
  const slugs = projects.length ? projects : demoProjects;
  return slugs.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/realisations/${project.slug}` },
    robots: project.demo ? { index: false } : undefined,
    openGraph: project.coverUrl ? { images: [{ url: project.coverUrl }] } : undefined,
  };
}

export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[70vh] bg-ivoire" />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();
  const others = (await getProjects()).filter((p) => p.slug !== project.slug).slice(0, 3);

  const facts = [
    { label: "Catégorie", value: categoryLabel(project.category) },
    { label: "Localisation", value: project.location },
    { label: "Année", value: project.year?.toString() ?? null },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <>
      <article>
        <header className="blueprint bg-ivoire pb-12 pt-10 md:pt-14">
          <div className="container-archi">
            <Breadcrumbs
              items={[
                { href: "/realisations", label: "Réalisations" },
                { href: `/realisations/${project.slug}`, label: project.title },
              ]}
            />
            <div className="grid-editorial mt-12 items-end gap-y-8 md:mt-16">
              <div className="col-span-4 md:col-span-8">
                <div className="flex items-center gap-3">
                  <Eyebrow className="text-terracotta">{categoryLabel(project.category)}</Eyebrow>
                  {project.demo ? <DemoBadge /> : null}
                </div>
                <h1 className="mt-6 text-display">{project.title}</h1>
                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-charbon-soft">{project.summary}</p>
              </div>
              {facts.length ? (
                <dl className="col-span-4 grid grid-cols-3 gap-4 border-t border-charbon/15 pt-5 md:col-span-4">
                  {facts.map((f) => (
                    <div key={f.label}>
                      <dt className="eyebrow text-encre">{f.label}</dt>
                      <dd className="mt-2 text-sm font-semibold">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </div>
        </header>

        <div className="bg-ivoire">
          <div className="container-archi">
            <ProjectVisual project={project} className="aspect-[16/9] w-full" sizes="100vw" />
          </div>
        </div>

        <Section labelledBy="contexte-title">
          <div className="grid-editorial gap-y-12">
            <div className="col-span-4 md:col-span-3">
              <Eyebrow index="01">Le projet</Eyebrow>
              <h2 id="contexte-title" className="sr-only">
                Description du projet
              </h2>
            </div>
            <div className="col-span-4 md:col-span-7 md:col-start-5">
              <RichText text={project.description} className="prose-archi text-lg" />
            </div>
          </div>
        </Section>

        {project.steps.length ? (
          <Section tone="sable" labelledBy="etapes-title">
            <SectionHeader index="02" eyebrow="Étapes" id="etapes-title" title="Du besoin au résultat." />
            <ol className="grid gap-8 md:grid-cols-4">
              {project.steps.map((s, i) => (
                <li key={`${s.title}-${i}`} className="border-t-2 border-charbon pt-4">
                  <span className="eyebrow text-terracotta">Étape {i + 1}</span>
                  <h3 className="mt-2 text-2xl">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charbon-soft">{s.text}</p>
                </li>
              ))}
            </ol>
          </Section>
        ) : null}

        {project.beforeUrl && project.afterUrl ? (
          <Section labelledBy="avant-apres-title">
            <SectionHeader eyebrow="Avant / après" id="avant-apres-title" title="La transformation." />
            <BeforeAfter before={project.beforeUrl} after={project.afterUrl} alt={project.title} />
          </Section>
        ) : null}

        {project.gallery.length ? (
          <Section tone="white" labelledBy="galerie-title">
            <SectionHeader eyebrow="Galerie" id="galerie-title" title="Plans, rendus et images." />
            <ul className="grid gap-4 sm:grid-cols-2">
              {project.gallery.map((g, i) => (
                <li key={g.url} className={i % 3 === 0 ? "sm:col-span-2" : undefined}>
                  <div className={`relative overflow-hidden bg-sable ${i % 3 === 0 ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
                    <Image src={g.url} alt={g.alt || project.title} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {project.result ? (
          <Section tone="dark" labelledBy="resultat-title">
            <div className="grid-editorial gap-y-6">
              <div className="col-span-4 md:col-span-3">
                <Eyebrow className="text-sable">Résultat</Eyebrow>
                <h2 id="resultat-title" className="sr-only">
                  Résultat
                </h2>
              </div>
              <p className="col-span-4 font-display text-[clamp(1.5rem,1.1rem+1.5vw,2.25rem)] leading-snug md:col-span-8 md:col-start-5">
                {project.result}
              </p>
            </div>
          </Section>
        ) : null}
      </article>

      {others.length ? (
        <Section labelledBy="autres-title">
          <SectionHeader eyebrow="Autres réalisations" id="autres-title" title="À voir aussi" action={<TextLink href="/realisations">Tout le portfolio</TextLink>} />
          <ul className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
      <CtaBand />
    </>
  );
}
