import type { Metadata } from "next";
import { AppShell } from "@/components/Layout/AppShell";
import { HomeEntry, type HomeFeaturedGame } from "@/components/Home/HomeEntry";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getCategoryPath } from "@/lib/categories";
import { getGamePath } from "@/lib/games";
import { getTopGames } from "@/lib/repositories/game.repository";
import { getLocalizedPath, siteConfig } from "@/lib/seo";
import type { GameListItem } from "@/types/game";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

const popularGameLinks = [
  { key: "pokemonFireRed", slug: "pokemon-fire-red" },
  { key: "pokemonEmerald", slug: "pokemon-emerald" },
  { key: "metroidFusion", slug: "metroid-fusion" },
  { key: "mother3", slug: "mother-3" },
] as const;
const guideKeys = ["saveStates", "mobile", "importSaves"] as const;
const categoryLinks = [
  { key: "rpg", slug: "rpg" },
  { key: "action", slug: "action" },
  { key: "platformer", slug: "platform" },
  { key: "adventure", slug: "adventure" },
] as const;
const faqKeys = ["roms", "mobile", "saves", "install"] as const;

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  const url = getLocalizedPath("/", locale);

  return {
    title: "RetroPixel - Browser GBA Emulator",
    description: t("seo.intro"),
    alternates: {
      canonical: url,
      languages: Object.fromEntries(routing.locales.map((appLocale) => [appLocale, getLocalizedPath("/", appLocale)])),
    },
    openGraph: {
      type: "website",
      url,
      siteName: siteConfig.name,
      title: "RetroPixel - Browser GBA Emulator",
      description: t("seo.intro"),
    },
    twitter: {
      card: "summary_large_image",
      title: "RetroPixel - Browser GBA Emulator",
      description: t("seo.intro"),
    },
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  const featuredGames = await getRandomFeaturedGames();
  const pageUrl = getLocalizedPath("/", locale);
  const alternateUrls = Object.fromEntries(routing.locales.map((appLocale) => [appLocale, getLocalizedPath("/", appLocale)]));
  const faqItems = faqKeys.map((key) => ({
    question: t(`seo.faq.${key}.question`),
    answer: t(`seo.faq.${key}.answer`),
  }));
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.description,
      inLanguage: locale,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteConfig.url}/library?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
      logo: `${siteConfig.url}/opengraph-image`,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: t("title"),
      url: pageUrl,
      description: t("seo.intro"),
      inLanguage: locale,
      isPartOf: {
        "@type": "WebSite",
        name: siteConfig.name,
        url: siteConfig.url,
      },
      alternateName: Object.values(alternateUrls),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];

  return (
    <AppShell>
      <HomeEntry featuredGames={featuredGames} />
      <section className="seo-content" aria-labelledby="seo-heading">
        <div className="seo-intro">
          <h2 id="seo-heading">{t("seo.heading")}</h2>
          <p>{t("seo.intro")}</p>
        </div>

        <div className="seo-grid seo-grid-three">
          <section className="seo-panel" aria-labelledby="popular-games-heading">
            <div className="panel-heading">
              <div>
                <h3 id="popular-games-heading">{t("seo.popular.title")}</h3>
                <p>{t("seo.popular.description")}</p>
              </div>
            </div>
            <div className="seo-link-grid">
              {popularGameLinks.map((game) => (
                <Link className="seo-link-card" href={getGamePath(game.slug)} key={game.key}>
                  <strong>{t(`seo.popular.items.${game.key}.title`)}</strong>
                  <span>{t(`seo.popular.items.${game.key}.description`)}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="seo-panel" aria-labelledby="categories-heading">
            <div className="panel-heading">
              <div>
                <h3 id="categories-heading">{t("seo.categories.title")}</h3>
                <p>{t("seo.categories.description")}</p>
              </div>
            </div>
            <div className="seo-chip-list">
              {categoryLinks.map((category) => (
                <Link href={getCategoryPath(category.slug)} key={category.key}>
                  {t(`seo.categories.items.${category.key}`)}
                </Link>
              ))}
            </div>
          </section>

          <section className="seo-panel" aria-labelledby="guides-heading">
            <div className="panel-heading">
              <div>
                <h3 id="guides-heading">{t("seo.guides.title")}</h3>
                <p>{t("seo.guides.description")}</p>
              </div>
            </div>
            <div className="seo-link-grid compact">
              {guideKeys.map((key) => (
                <Link className="seo-link-card" href="/settings" key={key}>
                  <strong>{t(`seo.guides.items.${key}.title`)}</strong>
                  <span>{t(`seo.guides.items.${key}.description`)}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <section className="seo-panel how-panel" aria-labelledby="how-heading">
          <div>
            <h3 id="how-heading">{t("seo.how.title")}</h3>
          </div>
          <ol className="how-list">
            {[0, 1, 2].map((index) => (
              <li key={index}>
                <strong>{t(`seo.how.steps.${index}.title`)}</strong>
                <span>{t(`seo.how.steps.${index}.description`)}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="seo-panel faq-panel" aria-labelledby="faq-heading">
          <div>
            <h3 id="faq-heading">{t("seo.faqTitle")}</h3>
          </div>
          <div className="faq-list">
            {faqItems.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </AppShell>
  );
}

async function getRandomFeaturedGames(): Promise<HomeFeaturedGame[]> {
  const games = await getTopGames(24);
  const shuffled = seededShuffle(games, getDailySeed()).slice(0, 4);

  return shuffled.map((game) => ({
    slug: game.slug,
    title: game.title,
    description: game.description,
    genre: game.genre,
    cover: game.cover,
    href: getGamePath(game.slug),
  }));
}

function seededShuffle(games: GameListItem[], seed: number) {
  const shuffled = [...games];
  let state = seed || 1;

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    state = (state * 1664525 + 1013904223) >>> 0;
    const swapIndex = state % (index + 1);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

function getDailySeed() {
  return Math.floor(Date.now() / 86_400_000);
}
