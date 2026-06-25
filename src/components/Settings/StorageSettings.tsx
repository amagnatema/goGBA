"use client";

import { useEffect } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { localStorageService } from "@/services/storage";
import { useEmulatorStore } from "@/store/emulatorStore";
import { useSaveStore } from "@/store/saveStore";

export function StorageSettings() {
  const t = useTranslations("SaveStates");
  const format = useFormatter();
  const activeRom = useEmulatorStore((state) => state.activeRom);
  const states = useSaveStore((state) => state.states);
  const sram = useSaveStore((state) => state.sram);
  const setStates = useSaveStore((state) => state.setStates);
  const setSram = useSaveStore((state) => state.setSram);

  useEffect(() => {
    if (!activeRom) {
      setStates([]);
      setSram(null);
      return;
    }

    let cancelled = false;

    const loadStorage = async () => {
      const [nextSram, nextStates] = await Promise.all([
        localStorageService.getSramSave(activeRom.id),
        localStorageService.getStateSlots(activeRom.id),
      ]);

      if (cancelled) return;
      setSram(nextSram ?? null);
      setStates(nextStates);
    };

    void loadStorage().catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [activeRom, setSram, setStates]);

  if (!activeRom) {
    return <p className="empty-copy">{t("settingsNoRom")}</p>;
  }

  return (
    <div className="storage-settings">
      <div className="storage-summary">
        <div>
          <span>{t("settingsRom")}</span>
          <strong>{activeRom.name}</strong>
        </div>
        <div>
          <span>SRAM</span>
          <strong>{sram ? format.dateTime(new Date(sram.updatedAt), { dateStyle: "short", timeStyle: "short" }) : t("empty")}</strong>
        </div>
      </div>
      <div className="slot-grid settings-slot-grid">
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
            </article>
          );
        })}
      </div>
    </div>
  );
}
