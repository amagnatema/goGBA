import { routing } from "@/i18n/routing";

export const siteConfig = {
  name: "RetroPixel",
  domain: "retropixel.cc",
  url: "https://retropixel.cc",
  description:
    "Play Game Boy Advance ROMs online with RetroPixel, a browser-based GBA emulator with keyboard controls, mobile controls, and local save states.",
  keywords: [
    "gba emulator",
    "play gba online",
    "game boy advance emulator",
    "browser gba emulator",
    "online gba emulator",
    "gba emulator browser",
    "pokemon gba online",
  ],
} as const;

export const staticSeoPaths = ["/", "/emulator", "/games", "/library", "/settings"] as const;

export function getLocalizedPath(path: string, locale: string) {
  const normalizedPath = path === "/" ? "" : path;

  if (locale === routing.defaultLocale) {
    return `${siteConfig.url}${normalizedPath || "/"}`;
  }

  return `${siteConfig.url}/${locale}${normalizedPath}`;
}

export function getLocaleAlternates(path: string) {
  return Object.fromEntries(routing.locales.map((locale) => [locale, getLocalizedPath(path, locale)]));
}
