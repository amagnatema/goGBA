import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getLocalizedPath, siteConfig, staticSeoPaths } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return routing.locales.flatMap((locale) =>
    staticSeoPaths.map((path) => ({
      url: getLocalizedPath(path, locale),
      lastModified: now,
      changeFrequency: path === "/" ? "daily" : "weekly",
      priority: path === "/" ? 1 : 0.7,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((alternateLocale) => [alternateLocale, getLocalizedPath(path, alternateLocale)]),
        ),
      },
    })),
  );
}
