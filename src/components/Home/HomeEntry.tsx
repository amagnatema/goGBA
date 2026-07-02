"use client";

import { Cpu, Database, Gauge, Sparkles, Volume2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const metrics = [
  { labelKey: "video", value: "240 x 160", icon: Gauge },
  { labelKey: "audio", value: "WebAudio", icon: Volume2 },
  { labelKey: "core", value: "mGBA / GBA.js", icon: Cpu },
  { labelKey: "saves", value: "IndexedDB", icon: Database },
] as const;

const featuredGames = ["pokemonFireRed", "marioKart", "metroidFusion"] as const;

export function HomeEntry() {
  const t = useTranslations("Home");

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
            <span>GBA</span>
          </div>
          <div className="featured-copy">
            <span>
              <Sparkles size={15} aria-hidden="true" />
              {t("hero.featuredGame")}
            </span>
            <strong>{t("hero.featuredTitle")}</strong>
            <p>{t("hero.featuredDescription")}</p>
          </div>
          <div className="featured-row" aria-label={t("hero.featuredGamesAria")}>
            {featuredGames.map((game) => (
              <span key={game}>{t(`hero.featuredGames.${game}.title`)}</span>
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
        {featuredGames.map((game, index) => (
          <Link className="discovery-tile" href="/emulator" key={game}>
            <span className="tile-cover" aria-hidden="true">
              {index + 1}
            </span>
            <span>
              <strong>{t(`hero.featuredGames.${game}.title`)}</strong>
              <small>{t("hero.collection", { genre: t(`hero.featuredGames.${game}.genre`) })}</small>
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
