import type { Metadata } from "next";
import { AppShell } from "@/components/Layout/AppShell";
import { PopularGames } from "@/components/PopularGames/PopularGames";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getGamePath } from "@/lib/games";
import { getGamesPage } from "@/lib/repositories/game.repository";
import { getLocalizedPath, siteConfig } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

type GamesPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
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

export default async function GamesPage({ params, searchParams }: GamesPageProps) {
  const { locale } = await params;
  const { page: requestedPage } = await searchParams;
  const t = await getTranslations({ locale, namespace: "Games" });
  const parsedPage = Number.parseInt(requestedPage ?? "1", 10);
  const { games: topGames, page, totalPages } = await getGamesPage(Number.isFinite(parsedPage) ? parsedPage : 1, 20);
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
      itemListElement: topGames.map((game, index) => ({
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

        <PopularGames games={topGames} />

        {totalPages > 1 ? (
          <nav className="games-pagination" aria-label={t("pagination.ariaLabel")}>
            <Link
              className={`pagination-link ${page === 1 ? "disabled" : ""}`}
              href={{ pathname: "/games", query: { page: Math.max(1, page - 1) } }}
              aria-disabled={page === 1}
              tabIndex={page === 1 ? -1 : undefined}
            >
              {t("pagination.previous")}
            </Link>
            <div className="pagination-pages">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                <Link
                  key={pageNumber}
                  className={`pagination-link pagination-number ${pageNumber === page ? "active" : ""}`}
                  href={{ pathname: "/games", query: { page: pageNumber } }}
                  aria-current={pageNumber === page ? "page" : undefined}
                >
                  {pageNumber}
                </Link>
              ))}
            </div>
            <Link
              className={`pagination-link ${page === totalPages ? "disabled" : ""}`}
              href={{ pathname: "/games", query: { page: Math.min(totalPages, page + 1) } }}
              aria-disabled={page === totalPages}
              tabIndex={page === totalPages ? -1 : undefined}
            >
              {t("pagination.next")}
            </Link>
          </nav>
        ) : null}
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </AppShell>
  );
}
