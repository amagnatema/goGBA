import type { Metadata } from "next";
import { LegalPage, generateLegalMetadata } from "../legal-page";

type PageProps = {
  params: Promise<{ locale: string }>;
};

const path = "/terms";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;

  return generateLegalMetadata({ locale, pageKey: "terms", path });
}

export default async function TermsPage({ params }: PageProps) {
  const { locale } = await params;

  return <LegalPage locale={locale} pageKey="terms" path={path} />;
}
