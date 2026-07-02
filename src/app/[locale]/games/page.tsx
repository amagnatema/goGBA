import type { Metadata } from "next";
import { AppShell } from "@/components/Layout/AppShell";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { games, getGamePath } from "@/lib/games";
import { getLocalizedPath, siteConfig } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

type GamesPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: GamesPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Games" });
  const path = "/games";
  const url = getLocalizedPath(path, locale);
  const title = t("meta.title");
  const description = t("meta.description");

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(routing.locales.map((appLocale) => [appLocale, getLocalizedPath(path, appLocale)])),
    },
    openGraph: {
      type: "website",
      url,
      siteName: siteConfig.name,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function GamesPage({ params }: GamesPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Games" });
  const pageUrl = getLocalizedPath("/games", locale);
  const description = t("description");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("meta.title"),
    url: pageUrl,
    description,
    inLanguage: locale,
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: games.map((game, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: getLocalizedPath(getGamePath(game.slug), locale),
        name: game.title,
      })),
    },
  };

  return (
    <AppShell>
      <section className="seo-content games-directory" aria-labelledby="games-heading">
        <div className="seo-intro">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1 id="games-heading">{t("title")}</h1>
          <p>{description}</p>
        </div>

        <div className="game-card-grid">
          {games.map((game) => (
            <Link className="game-card" href={getGamePath(game.slug)} key={game.slug}>
              <span className="game-card-kicker">
                {game.genre} / {game.releaseYear}
              </span>
              <strong>{game.title}</strong>
              <span>{game.metaDescription}</span>
            </Link>
          ))}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </AppShell>
  );
}
