import type { Metadata } from "next";
import { AppShell } from "@/components/Layout/AppShell";
import { routing, type AppLocale } from "@/i18n/routing";
import { faqContent } from "@/lib/faq";
import { getLocalizedPath, siteConfig } from "@/lib/seo";

type FaqPageProps = {
  params: Promise<{ locale: AppLocale }>;
};

const path = "/faq";

export async function generateMetadata({ params }: FaqPageProps): Promise<Metadata> {
  const { locale } = await params;
  const content = faqContent[locale];
  const url = getLocalizedPath(path, locale);

  return {
    title: content.metaTitle,
    description: content.metaDescription,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(routing.locales.map((appLocale) => [appLocale, getLocalizedPath(path, appLocale)])),
    },
    openGraph: {
      type: "website",
      url,
      siteName: siteConfig.name,
      title: content.metaTitle,
      description: content.metaDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: content.metaTitle,
      description: content.metaDescription,
    },
  };
}

export default async function FaqPage({ params }: FaqPageProps) {
  const { locale } = await params;
  const content = faqContent[locale];
  const pageUrl = getLocalizedPath(path, locale);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    name: content.title,
    url: pageUrl,
    inLanguage: locale,
    mainEntity: content.items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <AppShell>
      <article className="seo-content legal-page" aria-labelledby="faq-page-heading">
        <div className="seo-intro">
          <p className="eyebrow">{content.eyebrow}</p>
          <h1 id="faq-page-heading">{content.title}</h1>
          <p>{content.description}</p>
        </div>

        <section className="seo-panel faq-panel" aria-labelledby="faq-list-heading">
          <h2 id="faq-list-heading">{content.listTitle}</h2>
          <div className="faq-list">
            {content.items.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p className="eyebrow">{item.category}</p>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </AppShell>
  );
}
