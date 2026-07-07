import type { Metadata } from "next";
import { LegalPage, generateLegalMetadata } from "../legal-page";

type PageProps = {
  params: Promise<{ locale: string }>;
};

const path = "/contact";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;

  return generateLegalMetadata({ locale, pageKey: "contact", path });
}

export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params;

  return <LegalPage locale={locale} pageKey="contact" path={path} />;
}
