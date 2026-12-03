import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { getFeaturedCases } from "@/lib/catalog";
import { LOCALES, localePath } from "@/content/locales";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  // Home e /work nos três idiomas, cada uma apontando para as versões irmãs (hreflang)
  const translated = (path: string, changeFrequency: "monthly" | "weekly", priority: number): MetadataRoute.Sitemap =>
    LOCALES.map((l) => ({
      url: `${SITE_URL}${localePath(l, path)}`,
      lastModified: now,
      changeFrequency,
      priority,
      alternates: { languages: Object.fromEntries(LOCALES.map((o) => [o === "pt" ? "pt-BR" : o, `${SITE_URL}${localePath(o, path)}`])) },
    }));
  const staticRoutes: MetadataRoute.Sitemap = [
    ...translated("/", "monthly", 1),
    ...translated("/work", "weekly", 0.8),
    { url: `${SITE_URL}/cases`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  const cases: MetadataRoute.Sitemap = getFeaturedCases().map((c) => ({
    url: `${SITE_URL}/cases/${c.slug}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...cases];
}
