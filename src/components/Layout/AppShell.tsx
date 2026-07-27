import type { ReactNode } from "react";
import { Gamepad2, Library, Settings, Trophy } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/Settings/LanguageSwitcher";

type AppShellProps = {
  children: ReactNode;
};

const navItems = [
  { href: "/emulator", labelKey: "emulator", icon: Gamepad2 },
  { href: "/games", labelKey: "games", icon: Trophy },
  { href: "/library", labelKey: "library", icon: Library },
  { href: "/settings", labelKey: "settings", icon: Settings },
] as const;

const footerLinks = [
  { href: "/faq", labelKey: "faq" },
  { href: "/about", labelKey: "about" },
  { href: "/privacy-policy", labelKey: "privacy" },
  { href: "/terms", labelKey: "terms" },
  { href: "/contact", labelKey: "contact" },
] as const;

export function AppShell({ children }: AppShellProps) {
  const t = useTranslations("App");

  return (
    <>
      <a className="skip-nav" href="#main">
        {t("skipNav")}
      </a>
      <div className="app-shell">
        <header className="site-header">
          <div className="site-header-inner">
            <Link className="brand" href="/">
              <span className="brand-mark" aria-hidden="true">
                <Image className="brand-logo" src="/logo.png" alt="" width={42} height={42} priority />
              </span>
              <span>
                <strong>RetroPixel</strong>
                <small>{t("brandSubtitle")}</small>
              </span>
            </Link>
            <nav className="top-nav" aria-label={t("navigation.ariaLabel")}>
              {navItems.map((item) => (
                <Link className="nav-link" key={item.href} href={item.href}>
                  <item.icon size={18} aria-hidden="true" />
                  {t(`navigation.${item.labelKey}`)}
                </Link>
              ))}
              <LanguageSwitcher />
            </nav>
          </div>
        </header>
        <main id="main" className="app-main">
          {children}
        </main>
        <footer className="site-footer">
          <div className="site-footer-inner">
            <p>{t("footer.tagline")}</p>
            <nav className="footer-nav" aria-label={t("footer.ariaLabel")}>
              {footerLinks.map((item) => (
                <Link key={item.href} href={item.href}>
                  {t(`footer.links.${item.labelKey}`)}
                </Link>
              ))}
            </nav>
          </div>
        </footer>
      </div>
    </>
  );
}
