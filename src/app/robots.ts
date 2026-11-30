import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/devis/suivi"] }],
    sitemap: `${site.url.replace(/\/$/, "")}/sitemap.xml`,
  };
}
