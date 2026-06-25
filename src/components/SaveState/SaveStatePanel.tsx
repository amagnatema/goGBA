"use client";

import { Download, Upload } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import type { SaveRecord } from "@/types/emulator";

type SaveStatePanelProps = {
  states: SaveRecord[];
  disabled?: boolean;
  onSaveSlot: (slot: number) => Promise<void>;
  onLoadSlot: (slot: number) => Promise<void>;
};

export function SaveStatePanel({ states, disabled, onSaveSlot, onLoadSlot }: SaveStatePanelProps) {
  const t = useTranslations("SaveStates");
  const format = useFormatter();

  return (
    <section className="panel save-panel" aria-labelledby="save-states-heading">
      <div className="panel-heading">
        <div>
          <h2 id="save-states-heading">{t("title")}</h2>
          <p>{t("description")}</p>
        </div>
      </div>
      <div className="slot-grid">
        {Array.from({ length: 10 }, (_, index) => {
          const slot = index + 1;
          const save = states.find((item) => item.slot === slot);

          return (
            <article className="slot-card" key={slot}>
              <div>
                <strong>{t("slot", { slot })}</strong>
                <span>
                  {save
                    ? format.dateTime(new Date(save.updatedAt), { dateStyle: "short", timeStyle: "short" })
                    : t("empty")}
                </span>
              </div>
              <div className="slot-actions">
                <button
                  type="button"
                  className="icon-button"
                  aria-label={t("saveAria", { slot })}
                  onClick={() => void onSaveSlot(slot)}
                  disabled={disabled}
                >
                  <Download size={15} />
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={t("loadAria", { slot })}
                  onClick={() => void onLoadSlot(slot)}
                  disabled={disabled || !save}
                >
                  <Upload size={15} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
