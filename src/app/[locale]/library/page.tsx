import type { Metadata } from "next";
import { AppShell } from "@/components/Layout/AppShell";
import { LibraryView } from "@/components/Emulator/LibraryView";
import { routing } from "@/i18n/routing";
import { getLocalizedPath, siteConfig } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

type LibraryPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: LibraryPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Library" });
  const path = "/library";
  const url = getLocalizedPath(path, locale);
  const title = `${t("title")} - ${siteConfig.name}`;
  const description = t("empty");

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(routing.locales.map((appLocale) => [appLocale, getLocalizedPath(path, appLocale)])),
    },
    openGraph: {
      type: "website",
      url,
      siteName: siteConfig.name,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default function LibraryPage() {
  return (
    <AppShell>
      <LibraryView />
    </AppShell>
  );
}
