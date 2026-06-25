import { defineRouting } from "next-intl/routing";

export const locales = ["en", "zh", "ja", "ko"] as const;

export type AppLocale = (typeof locales)[number];

export const localeLabels: Record<AppLocale, string> = {
  en: "English",
  zh: "中文",
  ja: "日本語",
  ko: "한국어",
};

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  localePrefix: "as-needed",
});

export function isAppLocale(value: string): value is AppLocale {
  return locales.some((locale) => locale === value);
}
