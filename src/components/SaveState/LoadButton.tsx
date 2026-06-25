"use client";

import { FolderOpen } from "lucide-react";
import { useTranslations } from "next-intl";

type LoadButtonProps = {
  onLoad: () => Promise<void>;
  disabled?: boolean;
};

export function LoadButton({ onLoad, disabled }: LoadButtonProps) {
  const t = useTranslations("Emulator");

  return (
    <button type="button" className="tool-button" onClick={() => void onLoad()} disabled={disabled}>
      <FolderOpen size={16} aria-hidden="true" />
      {t("loadSram")}
    </button>
  );
}
