"use client";

import { Cpu, Database, Gauge, Sparkles, Volume2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";

const metrics = [
  { labelKey: "video", value: "240 x 160", icon: Gauge },
  { labelKey: "audio", value: "WebAudio", icon: Volume2 },
  { labelKey: "core", value: "mGBA / GBA.js", icon: Cpu },
  { labelKey: "saves", value: "IndexedDB", icon: Database },
] as const;

export type HomeFeaturedGame = {
  slug: string;
  title: string;
  description: string;
  genre: string;
  cover?: string;
  href: string;
};

type HomeEntryProps = {
  featuredGames: HomeFeaturedGame[];
};

export function HomeEntry({ featuredGames }: HomeEntryProps) {
  const t = useTranslations("Home");
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const featuredGame = featuredGames[featuredIndex] ?? featuredGames[0];
  const visibleRailGames = featuredGames.filter((_, index) => index !== featuredIndex);

  useEffect(() => {
    if (featuredGames.length < 2) {
      return;
    }

    const interval = window.setInterval(() => {
      setFeaturedIndex((currentIndex) => {
        const nextIndex = Math.floor(Math.random() * (featuredGames.length - 1));

        return nextIndex >= currentIndex ? nextIndex + 1 : nextIndex;
      });
    }, 10_000);

    return () => window.clearInterval(interval);
  }, [featuredGames.length]);

  return (
    <div className="workspace home-entry">
      <section className="page-heading home-hero">
        <div className="hero-copy">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1>{t("title")}</h1>
          <p className="hero-subtitle">{t("hero.subtitle")}</p>
          <div className="hero-actions">
            <Link className="primary-button hero-primary" href="/emulator">
              {t("hero.startPlaying")}
            </Link>
            <Link className="tool-button hero-secondary" href="/games">
              {t("hero.browseGames")}
            </Link>
          </div>
        </div>
        <div className="hero-feature">
          <div className="featured-cover" aria-hidden="true">
            {featuredGame.cover ? (
              <span className="cover-image" style={{ backgroundImage: `url(${featuredGame.cover})` }} />
            ) : (
              <span>GBA</span>
            )}
          </div>
          <div className="featured-copy">
            <span>
              <Sparkles size={15} aria-hidden="true" />
              {t("hero.featuredGame")}
            </span>
            <strong>{featuredGame.title}</strong>
            <p>{featuredGame.description}</p>
          </div>
          <div className="featured-row" aria-label={t("hero.featuredGamesAria")}>
            {featuredGames.slice(0, 3).map((game) => (
              <span key={game.slug}>{game.title}</span>
            ))}
          </div>
          <div className="metric-strip" aria-label={t("runtimeCapabilities")}>
            {metrics.map((metric) => (
              <div className="metric" key={metric.labelKey}>
                <metric.icon size={16} aria-hidden="true" />
                <span>{t(`metrics.${metric.labelKey}`)}</span>
                <strong>{metric.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="discovery-rail" aria-label={t("hero.popularGamesAria")}>
        {visibleRailGames.slice(0, 3).map((game, index) => (
          <Link className="discovery-tile" href={game.href} key={game.slug}>
            <span className="tile-cover" aria-hidden="true">
              {game.cover ? <span className="cover-image" style={{ backgroundImage: `url(${game.cover})` }} /> : index + 1}
            </span>
            <span>
              <strong>{game.title}</strong>
              <small>{t("hero.collection", { genre: game.genre })}</small>
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
