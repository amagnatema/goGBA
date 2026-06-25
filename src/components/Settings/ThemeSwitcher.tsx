"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { themes } from "@/lib/themes";
import { useTheme } from "@/components/Layout/ThemeProvider";

export function ThemeSwitcher() {
  const t = useTranslations("Theme");
  const { theme: activeTheme, setTheme } = useTheme();

  return (
    <div className="theme-panel">
      <div className="theme-grid" role="radiogroup" aria-label={t("ariaLabel")}>
        {themes.map((theme) => {
          const isActive = theme.id === activeTheme;

          return (
            <button
              type="button"
              key={theme.id}
              className={`theme-card ${isActive ? "active" : ""}`}
              role="radio"
              aria-checked={isActive}
              onClick={() => setTheme(theme.id)}
              style={{ "--theme-accent": theme.swatches[2] } as CSSProperties}
            >
              <span className="theme-preview" aria-hidden="true">
                <span className="theme-screen" style={{ background: theme.swatches[0] }}>
                  <span style={{ background: theme.swatches[2] }} />
                  <span style={{ background: theme.swatches[3] }} />
                </span>
                <span className="theme-controls">
                  <span style={{ background: theme.swatches[1] }} />
                  <span style={{ background: theme.swatches[2] }} />
                  <span style={{ background: theme.swatches[3] }} />
                </span>
              </span>
              <span className="theme-copy">
                <strong>
                  {t(`options.${theme.id}.name`)}
                  {isActive ? <Check size={16} aria-hidden="true" /> : null}
                </strong>
                <span>{t(`options.${theme.id}.description`)}</span>
              </span>
              <span className="theme-swatches" aria-hidden="true">
                {theme.swatches.map((color) => (
                  <span key={color} style={{ background: color }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
