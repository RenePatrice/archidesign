import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Pole, Service } from "@/content/poles";
import type { Project } from "@/content/projects";
import { categoryLabel } from "@/content/projects";
import type { NewsPost } from "@/content/news";
import { newsCategoryLabel } from "@/content/news";
import { Illustration } from "@/components/illustrations";
import { DemoBadge } from "@/components/ui/section";
import { cn, formatDate, readingTime } from "@/lib/utils";

export function ServiceCard({ pole, service, index }: { pole: Pole; service: Service; index: number }) {
  return (
    <Link
      href={`/expertises/${pole.slug}/${service.slug}`}
      className="group flex h-full flex-col border-t border-charbon/15 pt-6 transition-colors hover:border-terracotta"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="eyebrow text-terracotta">
          {pole.number}.{index + 1}
        </span>
        <ArrowUpRight aria-hidden className="size-5 text-charbon/40 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-terracotta" />
      </div>
      <Illustration name={service.illustration} className="my-6 aspect-[4/3] w-full bg-ivoire-deep/60 p-6 text-charbon/70 transition-colors duration-500 group-hover:text-terracotta-deep" />
      <h3 className="text-2xl leading-tight">{service.title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-charbon-soft">{service.summary}</p>
    </Link>
  );
}

export function ProjectVisual({ project, className, sizes }: { project: Project; className?: string; sizes?: string }) {
  if (project.coverUrl) {
    return (
      <div className={cn("relative overflow-hidden bg-sable", className)}>
        <Image
          src={project.coverUrl}
          alt={project.title}
          fill
          sizes={sizes ?? "(min-width: 768px) 50vw, 100vw"}
          className="object-cover transition-transform duration-700 ease-[var(--ease-archi)] group-hover:scale-[1.03]"
        />
      </div>
    );
  }
  return (
    <div className={cn("blueprint relative flex items-center justify-center overflow-hidden bg-ivoire-deep", className)}>
      <Illustration name={project.illustration} className="w-4/5 text-charbon/60 transition-transform duration-700 ease-[var(--ease-archi)] group-hover:scale-[1.04]" />
    </div>
  );
}

export function ProjectCard({ project, aspect = "aspect-[4/3]", headingLevel = 3 }: { project: Project; aspect?: string; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <Link href={`/realisations/${project.slug}`} className="group block">
      <div className="relative">
        <ProjectVisual project={project} className={aspect} />
        {project.demo ? <DemoBadge className="absolute left-4 top-4" /> : null}
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <p className="eyebrow text-terracotta">{categoryLabel(project.category)}</p>
        {project.year || project.location ? (
          <p className="text-xs text-encre">{[project.location, project.year].filter(Boolean).join(" · ")}</p>
        ) : null}
      </div>
      <H className="mt-3 text-2xl leading-tight transition-colors group-hover:text-terracotta-deep">{project.title}</H>
      <p className="mt-2 text-sm leading-relaxed text-charbon-soft">{project.summary}</p>
    </Link>
  );
}

export function NewsCard({ post, headingLevel = 3 }: { post: NewsPost; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <Link href={`/actualites/${post.slug}`} className="group flex h-full flex-col border-t border-charbon/15 pt-6 transition-colors hover:border-terracotta">
      <div className="flex items-center gap-3 text-xs text-encre">
        <span className="eyebrow text-terracotta">{newsCategoryLabel(post.category)}</span>
        <span aria-hidden>·</span>
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        <span aria-hidden>·</span>
        <span>{readingTime(post.body)} min</span>
      </div>
      <H className="mt-4 text-2xl leading-tight transition-colors group-hover:text-terracotta-deep">{post.title}</H>
      <p className="mt-3 text-sm leading-relaxed text-charbon-soft">{post.excerpt}</p>
      <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold">
        Lire l’article
        <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
