"use client";

import { Save } from "lucide-react";
import { useTranslations } from "next-intl";

type SaveButtonProps = {
  onSave: () => Promise<void>;
  disabled?: boolean;
};

export function SaveButton({ onSave, disabled }: SaveButtonProps) {
  const t = useTranslations("Emulator");

  return (
    <button type="button" className="tool-button" onClick={() => void onSave()} disabled={disabled}>
      <Save size={16} aria-hidden="true" />
      {t("saveSram")}
    </button>
  );
}
