import type { Metadata, Viewport } from "next";
import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { getLocaleAlternates, siteConfig } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  title: {
    default: "RetroPixel - Browser GBA Emulator",
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  alternates: {
    canonical: "/",
    languages: getLocaleAlternates("/"),
  },
  openGraph: {
    type: "website",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: "RetroPixel - Browser GBA Emulator",
    description: siteConfig.description,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "RetroPixel browser GBA emulator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RetroPixel - Browser GBA Emulator",
    description: siteConfig.description,
    images: ["/opengraph-image"],
  },
  category: "gaming",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0f12",
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const locale = await getLocale();
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html lang={locale}>
      <head>
        <script
          defer
          src="https://vibeloft.ai/telemetry/v1.js"
          data-vl-product-id="b9d1dc0d-7b5c-43a3-9a40-d2a7775f4a8f"
          data-vl-auth-key="REPLACE_WITH_NEW_WEB_AUTH_KEY"
        />
      </head>
      <body>
        {children}
        {gaId ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${gaId}', {
                    page_path: window.location.pathname,
                    linker: { domains: ['${siteConfig.domain}'] }
                  });
                `,
              }}
            />
          </>
        ) : null}
      </body>
    </html>
  );
}
