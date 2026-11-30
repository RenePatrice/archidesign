import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Pole, Service } from "@/content/poles";
import type { Project } from "@/content/projects";
import { categoryLabel } from "@/content/projects";
import type { NewsPost } from "@/content/news";
import { newsCategoryLabel } from "@/content/news";
import { serviceImage } from "@/content/imagery";
import { Illustration } from "@/components/illustrations";
import { Photo } from "@/components/ui/photo";
import { DemoBadge } from "@/components/ui/section";
import { cn, formatDate, readingTime } from "@/lib/utils";

export function ServiceCard({ pole, service, index }: { pole: Pole; service: Service; index: number }) {
  return (
    <Link href={`/expertises/${pole.slug}/${service.slug}`} className="group block h-full">
      <div className="relative overflow-hidden rounded-[1.5rem]">
        <Photo name={serviceImage(pole.slug, service.slug)} className="tile-img aspect-[4/3]" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" />
        <span className="glass-light absolute left-4 top-4 rounded-full px-3 py-1 font-display text-sm font-semibold text-ink">
          {pole.number}.{index + 1}
        </span>
        <span className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-paper text-ink opacity-0 shadow-lg transition-all duration-500 group-hover:opacity-100">
          <ArrowUpRight aria-hidden className="size-4" />
        </span>
      </div>
      <h3 className="mt-5 text-[1.75rem] leading-tight transition-colors group-hover:text-forest">{service.title}</h3>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{service.summary}</p>
    </Link>
  );
}

export function ProjectVisual({ project, className, sizes }: { project: Project; className?: string; sizes?: string }) {
  if (project.coverUrl) {
    return (
      <div className={cn("relative overflow-hidden bg-sand", className)}>
        <Image src={project.coverUrl} alt={project.title} fill sizes={sizes ?? "(min-width: 768px) 50vw, 100vw"} className="tile-img object-cover" />
      </div>
    );
  }
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden bg-linen", className)}>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_70%_at_80%_10%,rgb(255_236_200/0.9),transparent_60%)]" />
      <Illustration name={project.illustration} className="tile-img relative w-3/4 text-forest/70" />
    </div>
  );
}

export function ProjectCard({ project, aspect = "aspect-[4/3]", headingLevel = 3 }: { project: Project; aspect?: string; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <Link href={`/realisations/${project.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-[1.75rem]">
        <ProjectVisual project={project} className={aspect} />
        {project.demo ? <DemoBadge className="absolute left-4 top-4" /> : null}
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <p className="eyebrow text-forest">{categoryLabel(project.category)}</p>
        {project.year || project.location ? <p className="text-xs text-ink-soft">{[project.location, project.year].filter(Boolean).join(" · ")}</p> : null}
      </div>
      <H className="mt-2 text-[1.85rem] leading-tight transition-colors group-hover:text-forest">{project.title}</H>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{project.summary}</p>
    </Link>
  );
}

export function NewsCard({ post, headingLevel = 3 }: { post: NewsPost; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <Link href={`/actualites/${post.slug}`} className="card-soft group flex h-full flex-col p-7 transition-transform duration-500 hover:-translate-y-1">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
        <span className="rounded-full bg-forest/10 px-3 py-1 font-semibold text-forest">{newsCategoryLabel(post.category)}</span>
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        <span aria-hidden>·</span>
        <span>{readingTime(post.body)} min</span>
      </div>
      <H className="mt-5 text-[1.75rem] leading-[1.1] transition-colors group-hover:text-forest">{post.title}</H>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{post.excerpt}</p>
      <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium text-forest">
        Lire l’article
        <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
