import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameFAQ } from "@/components/GameFAQ/GameFAQ";
import { GameGallery } from "@/components/GameGallery/GameGallery";
import { AppShell } from "@/components/Layout/AppShell";
import { RelatedGames } from "@/components/RelatedGames/RelatedGames";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { games, getGamePath } from "@/lib/games";
import { getGameBySlug, getRelatedGames } from "@/lib/repositories/game.repository";
import { getLocalizedPath, siteConfig } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

type GamePageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => games.map((game) => ({ locale, slug: game.slug })));
}

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const game = await getGameBySlug(slug);

  if (!game) {
    return {};
  }

  const path = getGamePath(game.slug);
  const url = getLocalizedPath(path, locale);

  return {
    title: game.metaTitle,
    description: game.metaDescription,
    keywords: [...siteConfig.keywords, ...game.keywords],
    alternates: {
      canonical: url,
      languages: Object.fromEntries(routing.locales.map((appLocale) => [appLocale, getLocalizedPath(path, appLocale)])),
    },
    openGraph: {
      type: "article",
      url,
      siteName: siteConfig.name,
      title: game.metaTitle,
      description: game.metaDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: game.metaTitle,
      description: game.metaDescription,
    },
  };
}

export default async function GamePage({ params }: GamePageProps) {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "GameDetail" });
  const game = await getGameBySlug(slug);

  if (!game) {
    notFound();
  }

  const relatedGames = await getRelatedGames(game);
  const pageUrl = getLocalizedPath(getGamePath(game.slug), locale);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "VideoGame",
      name: game.title,
      url: pageUrl,
      description: game.metaDescription,
      genre: game.genre,
      datePublished: `${game.releaseYear}`,
      publisher: {
        "@type": "Organization",
        name: game.publisher,
      },
      author: {
        "@type": "Organization",
        name: game.developer,
      },
      image: game.cover,
      aggregateRating: game.rating
        ? {
            "@type": "AggregateRating",
            ratingValue: game.rating,
            bestRating: 5,
          }
        : undefined,
      gamePlatform: game.region,
      numberOfPlayers: game.players,
      inLanguage: locale,
      isPartOf: {
        "@type": "WebSite",
        name: siteConfig.name,
        url: siteConfig.url,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: game.faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: t("structuredData.howToName", { title: game.title }),
      description: t("structuredData.howToDescription", { title: game.title }),
      step: game.howToPlay.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        text: step,
      })),
    },
  ];

  return (
    <AppShell>
      <article className="seo-content game-detail" aria-labelledby="game-heading">
        <header className="game-hero">
          {game.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="game-cover" src={game.cover} alt="" />
          ) : null}
          <div>
            <p className="eyebrow">{game.genre} / {game.releaseYear}</p>
            <h1 id="game-heading">{game.metaTitle}</h1>
            <p>{game.description}</p>
          </div>
          <Link className="primary-button game-play-link" href="/">
            {t("openEmulator")}
          </Link>
        </header>

        <dl className="game-facts" aria-label={t("detailsAria", { title: game.title })}>
          <div>
            <dt>{t("facts.publisher")}</dt>
            <dd>{game.publisher}</dd>
          </div>
          <div>
            <dt>{t("facts.developer")}</dt>
            <dd>{game.developer}</dd>
          </div>
          <div>
            <dt>{t("facts.players")}</dt>
            <dd>{game.players}</dd>
          </div>
          <div>
            <dt>{t("facts.difficulty")}</dt>
            <dd>{game.difficulty}</dd>
          </div>
          <div>
            <dt>{t("facts.rating")}</dt>
            <dd>{game.rating ? `${game.rating}/5` : "Unrated"}</dd>
          </div>
          <div>
            <dt>{t("facts.language")}</dt>
            <dd>{game.language}</dd>
          </div>
        </dl>

        <section className="seo-panel game-section" aria-labelledby="storyline-heading">
          <div>
            <p className="eyebrow">{t("storyline.eyebrow")}</p>
            <h2 id="storyline-heading">{t("storyline.title", { title: game.shortTitle })}</h2>
          </div>
          <p className="game-copy">{game.storyline}</p>
        </section>

        <section className="seo-panel game-section" aria-labelledby="gameplay-heading">
          <div>
            <p className="eyebrow">{t("gameplay.eyebrow")}</p>
            <h2 id="gameplay-heading">{t("gameplay.title", { title: game.shortTitle })}</h2>
          </div>
          <p className="game-copy">{game.gameplay}</p>
        </section>

        <section className="seo-panel game-section" aria-labelledby="highlights-heading">
          <div>
            <p className="eyebrow">{t("highlights.eyebrow")}</p>
            <h2 id="highlights-heading">{t("highlights.title", { title: game.shortTitle })}</h2>
          </div>
          <ul className="game-list">
            {game.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </section>

        <section className="seo-panel game-section" aria-labelledby="play-heading">
          <div>
            <p className="eyebrow">{t("howTo.eyebrow")}</p>
            <h2 id="play-heading">{t("howTo.title", { title: game.shortTitle })}</h2>
          </div>
          <ol className="game-steps">
            {game.howToPlay.map((step, index) => (
              <li key={step}>
                <span>{index + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="seo-panel game-section" aria-labelledby="tips-heading">
          <div>
            <p className="eyebrow">{t("tips.eyebrow")}</p>
            <h2 id="tips-heading">{t("tips.title", { title: game.shortTitle })}</h2>
          </div>
          <ul className="game-list">
            {game.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>

        {game.screenshots.length > 0 ? (
          <section className="seo-panel game-section" aria-labelledby="screenshots-heading">
            <div>
              <p className="eyebrow">{t("screenshots.eyebrow")}</p>
              <h2 id="screenshots-heading">{t("screenshots.title", { title: game.shortTitle })}</h2>
            </div>
            <GameGallery screenshots={game.screenshots} />
          </section>
        ) : null}

        <section className="seo-panel faq-panel" aria-labelledby="game-faq-heading">
          <div>
            <p className="eyebrow">{t("faq.eyebrow")}</p>
            <h2 id="game-faq-heading">{t("faq.title", { title: game.shortTitle })}</h2>
          </div>
          <GameFAQ faqs={game.faqs} />
        </section>

        {relatedGames.length > 0 ? (
          <section className="seo-panel game-section" aria-labelledby="related-heading">
            <div>
              <p className="eyebrow">{t("related.eyebrow")}</p>
              <h2 id="related-heading">{t("related.title")}</h2>
            </div>
            <RelatedGames games={relatedGames} />
          </section>
        ) : null}
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </AppShell>
  );
}
