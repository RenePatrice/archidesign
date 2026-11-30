import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { allServices, poles } from "@/content/poles";
import { getNews, getProjects, getShopProducts, getTrainings } from "@/lib/data/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, "");
  const [projects, news, products, trainings] = await Promise.all([getProjects(), getNews(), getShopProducts(), getTrainings()]);
  const staticPaths = ["", "/a-propos", "/expertises", "/realisations", "/boutique", "/formations", "/actualites", "/contact", "/devis"];
  return [
    ...staticPaths.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.8 })),
    ...poles.map((p) => ({ url: `${base}/expertises/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...allServices().map(({ pole, service }) => ({
      url: `${base}/expertises/${pole.slug}/${service.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    // demo projects are noindex — never list them
    ...projects.filter((p) => !p.demo).map((p) => ({ url: `${base}/realisations/${p.slug}`, priority: 0.6 })),
    // demo products are noindex too
    ...products.filter((p) => !p.demo).map((p) => ({ url: `${base}/boutique/${p.slug}`, priority: 0.6 })),
    ...trainings.map((t) => ({ url: `${base}/formations/${t.slug}`, priority: 0.7 })),
    ...news.map((n) => ({ url: `${base}/actualites/${n.slug}`, lastModified: n.publishedAt, priority: 0.5 })),
    { url: `${base}/mentions-legales`, priority: 0.1 },
    { url: `${base}/confidentialite`, priority: 0.1 },
  ];
}
