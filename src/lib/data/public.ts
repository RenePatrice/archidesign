import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getPublicClient } from "@/lib/supabase/public";
import { demoProjects, type Project } from "@/content/projects";
import { staticNews, type NewsPost, type NewsCategory } from "@/content/news";
import type { IllustrationKey, ProjectCategory } from "@/content/poles";

/**
 * Public data reads. Published rows come from Supabase; while no row is
 * published (or Supabase is not configured) the site falls back to the
 * static content — demo projects are always flagged `demo: true`.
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

type ProjectRow = {
  slug: string;
  title: string;
  category: ProjectCategory;
  location: string | null;
  year: number | null;
  summary: string;
  description: string;
  steps: { title: string; text: string }[] | null;
  result: string | null;
  cover_url: string | null;
  gallery: { url: string; alt: string }[] | null;
  before_url: string | null;
  after_url: string | null;
};

function mapProject(r: ProjectRow): Project {
  return {
    slug: r.slug,
    title: r.title,
    category: r.category,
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
    illustration: categoryIllustration[r.category] ?? "plan",
    demo: false,
  };
}

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("projects");
  const sb = getPublicClient();
  if (!sb) return demoProjects;
  const { data, error } = await sb
    .from("projects")
    .select("slug,title,category,location,year,summary,description,steps,result,cover_url,gallery,before_url,after_url")
    .eq("published", true)
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) console.error("[data] projects:", error.message);
  if (error || !data?.length) return demoProjects;
  return (data as ProjectRow[]).map(mapProject);
}

export async function getProject(slug: string): Promise<Project | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("projects", `project:${slug}`);
  const projects = await getProjects();
  return projects.find((p) => p.slug === slug);
}

type NewsRow = {
  slug: string;
  title: string;
  excerpt: string;
  category: NewsCategory;
  body: string;
  cover_url: string | null;
  published_at: string | null;
  created_at: string;
};

export async function getNews(): Promise<NewsPost[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("news");
  const sb = getPublicClient();
  if (!sb) return staticNews;
  const { data, error } = await sb
    .from("news_posts")
    .select("slug,title,excerpt,category,body,cover_url,published_at,created_at")
    .eq("published", true)
    .order("published_at", { ascending: false, nullsFirst: false });
  if (error) console.error("[data] news:", error.message);
  if (error || !data?.length) return staticNews;
  return (data as NewsRow[]).map((r) => ({
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    category: r.category,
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
  const sb = getPublicClient();
  if (!sb) return [];
  const { data, error } = await sb
    .from("testimonials")
    .select("id,author_name,author_role,content")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .limit(12);
  if (error) {
    console.error("[data] testimonials:", error.message);
    return [];
  }
  return (data ?? []).map((r) => ({
    id: r.id as string,
    authorName: r.author_name as string,
    authorRole: (r.author_role as string | null) ?? null,
    content: r.content as string,
  }));
}
