import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { CONTROL_HELP } from "@/components/Controls/KeyboardMapper";
import { AppShell } from "@/components/Layout/AppShell";
import { LanguageSwitcher } from "@/components/Settings/LanguageSwitcher";
import { SettingsSection } from "@/components/Settings/SettingsSection";
import { StorageSettings } from "@/components/Settings/StorageSettings";
import { ThemeSwitcher } from "@/components/Settings/ThemeSwitcher";
import { routing } from "@/i18n/routing";
import { getLocalizedPath, siteConfig } from "@/lib/seo";

type SettingsPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: SettingsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Settings" });
  const path = "/settings";
  const url = getLocalizedPath(path, locale);
  const title = `${t("title")} - ${siteConfig.name}`;
  const description = t("storage.description");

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

export default function SettingsPage() {
  const t = useTranslations("Settings");

  return (
    <AppShell>
      <div className="settings-view">
        <section className="settings-heading">
          <div>
            <p className="eyebrow">{t("eyebrow")}</p>
            <h1>{t("title")}</h1>
          </div>
        </section>
        <div className="settings-grid">
          <div className="settings-column">
            <SettingsSection title={t("language.title")} description={t("language.description")}>
              <LanguageSwitcher />
            </SettingsSection>
            <SettingsSection title={t("keyboard.title")} description={t("keyboard.description")}>
              <div className="key-grid">
                {CONTROL_HELP.map(([keyboard, gba]) => (
                  <div className="key-row" key={keyboard}>
                    <kbd>{keyboard}</kbd>
                    <span>{gba}</span>
                  </div>
                ))}
              </div>
            </SettingsSection>
            <SettingsSection title={t("core.title")} description={t("core.description")}>
              <p>
                {t.rich("core.body", {
                  mgbaJs: () => <code>public/mgba.js</code>,
                  mgbaWasm: () => <code>public/mgba.wasm</code>,
                  createCore: () => <code>window.createMgbaCore</code>,
                })}
              </p>
            </SettingsSection>
          </div>
          <div className="settings-column">
            <SettingsSection title={t("theme.title")} description={t("theme.description")}>
              <ThemeSwitcher />
            </SettingsSection>
            <SettingsSection title={t("storage.title")} description={t("storage.description")}>
              <StorageSettings />
            </SettingsSection>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
