import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { repo, type ProjectRow } from "@/lib/repo";
import { demoProjects, type Project } from "@/content/projects";
import { staticNews, type NewsPost, type NewsCategory } from "@/content/news";
import type { IllustrationKey, ProjectCategory } from "@/content/poles";

/**
 * Public data reads. Published rows come from the storage back-end (Supabase
 * or the local dev store); while nothing is published the site falls back to
 * the static content — demo projects are always flagged `demo: true`.
 */

export type Testimonial = {
  id: string;
  authorName: string;
  authorRole: string | null;
  content: string;
};

const categoryIllustration: Record<ProjectCategory, IllustrationKey> = {
  architecture: "axonometric",
  construction: "facade",
  "design-interieur": "interior",
  peinture: "paint",
  mobilier: "furniture",
  impression: "print",
  graphisme: "print",
  calligraphie: "calligraphy",
  "dessin-art": "drawing",
};

function mapProject(r: ProjectRow): Project {
  const category = r.category as ProjectCategory;
  return {
    slug: r.slug,
    title: r.title,
    category,
    location: r.location,
    year: r.year,
    summary: r.summary,
    description: r.description,
    steps: Array.isArray(r.steps) ? r.steps : [],
    result: r.result,
    coverUrl: r.cover_url,
    gallery: Array.isArray(r.gallery) ? r.gallery : [],
    beforeUrl: r.before_url,
    afterUrl: r.after_url,
    illustration: categoryIllustration[category] ?? "plan",
    demo: false,
  };
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("projects");
  const rows = await repo.publishedProjects().catch(() => []);
  return rows.length ? rows.map(mapProject) : demoProjects;
}

export async function getProject(slug: string): Promise<Project | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("projects", `project:${slug}`);
  const projects = await getProjects();
  return projects.find((p) => p.slug === slug);
}

export async function getNews(): Promise<NewsPost[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("news");
  const rows = await repo.publishedNews().catch(() => []);
  if (!rows.length) return staticNews;
  return rows.map((r) => ({
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    category: r.category as NewsCategory,
    body: r.body,
    coverUrl: r.cover_url,
    publishedAt: r.published_at ?? r.created_at,
  }));
}

export async function getNewsPost(slug: string): Promise<NewsPost | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("news", `news:${slug}`);
  const posts = await getNews();
  return posts.find((p) => p.slug === slug);
}

/** Authentic, moderated testimonials only — no fallback: empty hides the section. */
export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("testimonials");
  const rows = await repo.publishedTestimonials().catch(() => []);
  return rows.map((r) => ({ id: r.id, authorName: r.author_name, authorRole: r.author_role, content: r.content }));
}
