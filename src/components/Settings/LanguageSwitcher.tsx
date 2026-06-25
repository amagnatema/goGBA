"use client";

import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { localeLabels, locales, type AppLocale } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LanguageSwitcher() {
  const activeLocale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Language");

  return (
    <div className="language-grid" role="radiogroup" aria-label={t("ariaLabel")}>
      {locales.map((locale) => {
        const isActive = locale === activeLocale;

        return (
          <button
            type="button"
            key={locale}
            className={`language-card ${isActive ? "active" : ""}`}
            role="radio"
            aria-checked={isActive}
            onClick={() => router.replace(pathname, { locale })}
          >
            <span>
              <strong>{localeLabels[locale]}</strong>
              <small>{t(`native.${locale}`)}</small>
            </span>
            {isActive ? <Check size={18} aria-hidden="true" /> : null}
          </button>
        );
      })}
    </div>
  );
}
