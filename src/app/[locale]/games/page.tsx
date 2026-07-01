import type { Metadata } from "next";
import { AppShell } from "@/components/Layout/AppShell";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { games, getGamePath } from "@/lib/games";
import { getLocalizedPath, siteConfig } from "@/lib/seo";

type GamesPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: GamesPageProps): Promise<Metadata> {
  const { locale } = await params;
  const path = "/games";
  const url = getLocalizedPath(path, locale);
  const title = "Popular GBA Games Online";
  const description =
    "Browse popular Game Boy Advance games with RetroPixel pages for browser play, local saves, controls, FAQs, and SEO-friendly game details.";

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
  const pageUrl = getLocalizedPath("/games", locale);
  const description =
    "Browse popular Game Boy Advance games, then open a focused page with play notes, local save guidance, FAQs, and structured data.";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Popular GBA Games Online",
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
          <p className="eyebrow">GBA library</p>
          <h1 id="games-heading">Popular GBA games online</h1>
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
