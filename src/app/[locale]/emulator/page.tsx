import type { Metadata } from "next";
import { AppShell } from "@/components/Layout/AppShell";
import { EmulatorWorkspace } from "@/components/Emulator/EmulatorWorkspace";
import { routing } from "@/i18n/routing";
import { getLocalizedPath, siteConfig } from "@/lib/seo";
import { getTranslations } from "next-intl/server";

type EmulatorPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: EmulatorPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  const url = getLocalizedPath("/emulator", locale);

  return {
    title: t("emulatorPage.metaTitle"),
    description: t("emulatorPage.metaDescription"),
    alternates: {
      canonical: url,
      languages: Object.fromEntries(
        routing.locales.map((appLocale) => [appLocale, getLocalizedPath("/emulator", appLocale)]),
      ),
    },
    openGraph: {
      type: "website",
      url,
      siteName: siteConfig.name,
      title: t("emulatorPage.metaTitle"),
      description: t("emulatorPage.metaDescription"),
    },
    twitter: {
      card: "summary_large_image",
      title: t("emulatorPage.metaTitle"),
      description: t("emulatorPage.metaDescription"),
    },
  };
}

export default function EmulatorPage() {
  return (
    <AppShell>
      <EmulatorWorkspace />
    </AppShell>
  );
}
