"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

type SettingsSectionProps = {
  title: string;
  description: string;
  children: React.ReactNode;
};

export function SettingsSection({ title, description, children }: SettingsSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const contentId = useId();
  const t = useTranslations("Settings.toggle");

  return (
    <section className={`panel settings-panel settings-section ${isOpen ? "open" : ""}`}>
      <div className="settings-section-header">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <button
          type="button"
          className="settings-toggle"
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={() => setIsOpen((current) => !current)}
        >
          <ChevronDown size={22} aria-hidden="true" />
          <span className="sr-only">{isOpen ? t("collapse", { title }) : t("expand", { title })}</span>
        </button>
      </div>
      {isOpen ? (
        <div id={contentId} className="settings-section-content">
          {children}
        </div>
      ) : null}
    </section>
  );
}
