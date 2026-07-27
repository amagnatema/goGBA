"use client";

import { ChevronDown, Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { localeLabels, locales, type AppLocale } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LanguageSwitcher() {
  const activeLocale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Language");

  return (
    <label className="header-language-switcher">
      <Languages className="header-language-icon" size={18} aria-hidden="true" />
      <span className="sr-only">{t("ariaLabel")}</span>
      <select
        aria-label={t("ariaLabel")}
        value={activeLocale}
        onChange={(event) => router.replace(pathname, { locale: event.target.value as AppLocale })}
      >
        {locales.map((locale) => (
          <option key={locale} value={locale}>
            {localeLabels[locale]}
          </option>
        ))}
      </select>
      <ChevronDown className="header-language-chevron" size={15} aria-hidden="true" />
    </label>
  );
}
