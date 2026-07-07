import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/Layout/AppShell";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getLocalizedPath, siteConfig } from "@/lib/seo";

export type LegalPageKey = "about" | "privacy" | "terms" | "contact";

type LegalPageProps = {
  locale: string;
  pageKey: LegalPageKey;
  path: string;
};

type LegalSection = {
  title: string;
  body?: string[];
  items?: string[];
};

type ContactAction = {
  label: string;
  href: string;
};

export async function generateLegalMetadata({
  locale,
  pageKey,
  path,
}: LegalPageProps): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `Legal.pages.${pageKey}` });
  const url = getLocalizedPath(path, locale);
  const title = t("meta.title");
  const description = t("meta.description");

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

export async function LegalPage({ locale, pageKey, path }: LegalPageProps) {
  const t = await getTranslations({ locale, namespace: `Legal.pages.${pageKey}` });
  const shared = await getTranslations({ locale, namespace: "Legal.shared" });
  const sections = t.raw("sections") as LegalSection[];
  const action = hasAction(pageKey) ? (t.raw("action") as ContactAction) : undefined;
  const pageUrl = getLocalizedPath(path, locale);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t("title"),
    url: pageUrl,
    description: t("meta.description"),
    inLanguage: locale,
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
    },
  };

  return (
    <AppShell>
      <article className="seo-content legal-page" aria-labelledby="legal-heading">
        <header className="legal-hero">
          <div>
            <p className="eyebrow">{t("eyebrow")}</p>
            <h1 id="legal-heading">{t("title")}</h1>
            <p>{t("intro")}</p>
          </div>
          <div className="legal-contact-card" aria-label={shared("contactCardAria")}>
            <span>{shared("contactLabel")}</span>
            <a href="mailto:amagnatema@gmail.com">amagnatema@gmail.com</a>
          </div>
        </header>

        <div className="legal-section-list">
          {sections.map((section, index) => {
            const sectionId = `legal-section-${index + 1}`;

            return (
              <section className="seo-panel legal-section" key={section.title} aria-labelledby={sectionId}>
                <h2 id={sectionId}>{section.title}</h2>
              {section.body?.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.items ? (
                <ul>
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                ) : null}
              </section>
            );
          })}
        </div>

        {action ? (
          <section className="seo-panel legal-action" aria-labelledby="legal-action-heading">
            <div>
              <p className="eyebrow">{shared("nextStep")}</p>
              <h2 id="legal-action-heading">{t("actionTitle")}</h2>
              <p>{t("actionDescription")}</p>
            </div>
            <Link className="primary-button" href={action.href}>
              {action.label}
            </Link>
          </section>
        ) : null}
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </AppShell>
  );
}

function hasAction(pageKey: LegalPageKey) {
  return pageKey === "about" || pageKey === "privacy" || pageKey === "terms";
}
