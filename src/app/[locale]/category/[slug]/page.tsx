import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameCard } from "@/components/GameCard/GameCard";
import { AppShell } from "@/components/Layout/AppShell";
import { routing, type AppLocale } from "@/i18n/routing";
import { filterGamesByCategory, gameCategories, getCategoryBySlug, getCategoryPath } from "@/lib/categories";
import { getGamePath } from "@/lib/games";
import { getTopGames } from "@/lib/repositories/game.repository";
import { getLocalizedPath, siteConfig } from "@/lib/seo";

type CategoryPageProps = {
  params: Promise<{ locale: AppLocale; slug: string }>;
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => gameCategories.map((category) => ({ locale, slug: category.slug })));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    return {};
  }

  const path = getCategoryPath(category.slug);
  const url = getLocalizedPath(path, locale);
  const title = `${category.label} - Play Online | ${siteConfig.name}`;

  return {
    title,
    description: category.description,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(routing.locales.map((appLocale) => [appLocale, getLocalizedPath(path, appLocale)])),
    },
    openGraph: {
      type: "website",
      url,
      siteName: siteConfig.name,
      title,
      description: category.description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: category.description,
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { locale, slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const topGames = await getTopGames(100);
  const categoryGames = filterGamesByCategory(topGames, category);
  const listedGames = categoryGames.length > 0 ? categoryGames : topGames.slice(0, 12);
  const pageUrl = getLocalizedPath(getCategoryPath(category.slug), locale);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.label,
    url: pageUrl,
    description: category.description,
    inLanguage: locale,
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: listedGames.map((game, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: getLocalizedPath(getGamePath(game.slug), locale),
        name: game.title,
      })),
    },
  };

  return (
    <AppShell>
      <section className="seo-content games-directory" aria-labelledby="category-heading">
        <div className="seo-intro">
          <p className="eyebrow">Game category</p>
          <h1 id="category-heading">{category.label}</h1>
          <p>{category.description}</p>
        </div>

        <div className="game-card-grid">
          {listedGames.map((game) => (
            <GameCard game={game} key={game.slug} />
          ))}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </AppShell>
  );
}
