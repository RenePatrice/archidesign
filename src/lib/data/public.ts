import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { repo, type ProductRow, type ProjectRow, type SessionRow, type TrainingRow } from "@/lib/repo";
import { usesEmbeddedDb } from "@/lib/db";
import { demoProducts, type Product } from "@/content/products";
import { shopCategories, type ShopCategorySlug } from "@/content/shop";
import { trainings as staticTrainings, type Training, type TrainingSession } from "@/content/trainings";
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

// ------------------------------------------------------------------ boutique

/** Demo products may be ordered only locally (or when explicitly enabled). */
export const demoOrdersAllowed = usesEmbeddedDb || process.env.SHOP_DEMO_ORDERS === "1";

const NL = String.fromCharCode(10);
const BULLET = /^\s*[-•*]\s+/;

function mapProduct(r: ProductRow): Product {
  const lines = r.description.split(NL);
  const highlights = lines.filter((l) => BULLET.test(l)).map((l) => l.replace(BULLET, "").trim());
  const text = lines.filter((l) => !BULLET.test(l)).join(NL).trim();
  const known = shopCategories.some((c) => c.slug === r.category_slug);
  return {
    slug: r.slug,
    title: r.title,
    category: (known ? r.category_slug : "materiels-construction") as ShopCategorySlug,
    tagline: text.split(/(?<=[.!?])\s/)[0] ?? "",
    description: text,
    highlights,
    priceGnf: r.price_gnf,
    unit: r.unit,
    image: null,
    imageUrl: r.images[0] ?? null,
    gallery: r.images,
    inStock: r.stock > 0,
    lowStock: r.stock > 0 && r.stock <= r.stock_alert,
    featured: r.featured,
    demo: false,
  };
}

export async function getShopProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  const rows = await repo.publishedProducts().catch(() => []);
  return rows.length ? rows.map(mapProduct) : demoProducts;
}

export async function getShopProduct(slug: string): Promise<Product | undefined> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", `product:${slug}`);
  return (await getShopProducts()).find((p) => p.slug === slug);
}

// ------------------------------------------------------------------ formations

function mapTraining(r: TrainingRow): Training {
  const fallback = staticTrainings.find((t) => t.slug === r.slug);
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    theme: r.theme || fallback?.theme || "Formation",
    summary: r.summary,
    description: r.description || r.summary,
    image: r.image_url ? null : (fallback?.image ?? "pole-formation"),
    imageUrl: r.image_url,
    outcomes: r.outcomes ?? [],
    modules: (r.program ?? []).map((m) => (typeof m === "string" ? { title: m } : m)),
    requirements: r.requirements ?? [],
    audience: r.audience ?? "",
    level: r.level,
    format: r.format,
    duration: r.duration,
    priceGnf: r.price_gnf,
    admission: r.admission,
    serviceRef: fallback?.serviceRef ?? "formation",
  };
}

export async function getTrainings(): Promise<Training[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("trainings");
  const rows = await repo.publishedTrainings().catch(() => []);
  return rows.length ? rows.map(mapTraining) : staticTrainings;
}

export async function getTraining(slug: string): Promise<Training | undefined> {
  "use cache";
  cacheLife("minutes");
  cacheTag("trainings", `training:${slug}`);
  return (await getTrainings()).find((t) => t.slug === slug);
}

function mapSession(r: SessionRow): TrainingSession {
  return {
    id: r.id,
    trainingSlug: r.training_slug,
    startsOn: r.starts_on,
    endsOn: r.ends_on,
    seats: r.seats,
    seatsLeft: r.seats == null ? null : Math.max(r.seats - r.enrolled, 0),
    location: r.location,
    schedule: r.schedule,
  };
}

/** Real, upcoming sessions only (never invented): empty = « dates à venir ». */
export async function getUpcomingSessions(): Promise<TrainingSession[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("sessions");
  const rows = await repo.upcomingSessions().catch(() => []);
  return rows.map(mapSession);
}
