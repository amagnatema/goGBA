import type { ReactNode } from "react";
import { Gamepad2, Library, Settings } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

type AppShellProps = {
  children: ReactNode;
};

const navItems = [
  { href: "/emulator", labelKey: "emulator", icon: Gamepad2 },
  { href: "/library", labelKey: "library", icon: Library },
  { href: "/settings", labelKey: "settings", icon: Settings },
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
                G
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
            </nav>
          </div>
        </header>
        <main id="main" className="app-main">
          {children}
        </main>
      </div>
    </>
  );
}
