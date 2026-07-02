import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { games, getGamePath } from "@/lib/games";
import { getLocalizedPath, staticSeoPaths } from "@/lib/seo";

export const revalidate = 86400;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const paths = [...staticSeoPaths, ...games.map((game) => getGamePath(game.slug))];

  return routing.locales.flatMap((locale) =>
    paths.map((path) => {
      const isHome = path === "/";
      const isGame = path.startsWith("/games/");

      return {
        url: getLocalizedPath(path, locale),
        lastModified,
        changeFrequency: isHome ? "daily" : "weekly",
        priority: isHome ? 1 : isGame ? 0.8 : 0.7,
        alternates: {
          languages: {
            ...Object.fromEntries(
              routing.locales.map((alternateLocale) => [
                alternateLocale,
                getLocalizedPath(path, alternateLocale),
              ]),
            ),
            "x-default": getLocalizedPath(path, routing.defaultLocale),
          },
        },
      };
    }),
  );
}
