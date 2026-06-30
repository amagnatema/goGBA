import type { Metadata, Viewport } from "next";
import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "RetroPixel - Browser GBA Emulator",
  description: "Play local Game Boy Advance ROMs in your browser with keyboard, touch controls, and local saves.",
  keywords: [
    "online gba emulator",
    "gba emulator browser",
    "play gba online",
    "pokemon gba online",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0f12",
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const locale = await getLocale();

  return (
    <html lang={locale}>
      <body>{children}</body>
    </html>
  );
}
