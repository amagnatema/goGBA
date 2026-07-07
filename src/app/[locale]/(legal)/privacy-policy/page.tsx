import type { Metadata } from "next";
import { LegalPage, generateLegalMetadata } from "../legal-page";

type PageProps = {
  params: Promise<{ locale: string }>;
};

const path = "/privacy-policy";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;

  return generateLegalMetadata({ locale, pageKey: "privacy", path });
}

export default async function PrivacyPolicyPage({ params }: PageProps) {
  const { locale } = await params;

  return <LegalPage locale={locale} pageKey="privacy" path={path} />;
}
