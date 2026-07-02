import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/Layout/AppShell";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { games, getGameBySlug, getGamePath } from "@/lib/games";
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
  const game = getGameBySlug(slug);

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
  const game = getGameBySlug(slug);

  if (!game) {
    notFound();
  }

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
        </dl>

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

        <section className="seo-panel faq-panel" aria-labelledby="game-faq-heading">
          <div>
            <p className="eyebrow">{t("faq.eyebrow")}</p>
            <h2 id="game-faq-heading">{t("faq.title", { title: game.shortTitle })}</h2>
          </div>
          <div className="faq-list">
            {game.faqs.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </AppShell>
  );
}
