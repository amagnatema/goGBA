import type { Metadata } from "next";
import { LegalPage, generateLegalMetadata } from "../legal-page";

type PageProps = {
  params: Promise<{ locale: string }>;
};

const path = "/about";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;

  return generateLegalMetadata({ locale, pageKey: "about", path });
}

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;

  return <LegalPage locale={locale} pageKey="about" path={path} />;
}
