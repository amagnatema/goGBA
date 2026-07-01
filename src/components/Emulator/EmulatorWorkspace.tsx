"use client";

import { useEffect } from "react";
import { Cpu, Database, Gauge, Volume2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { EmulatorCanvas } from "@/components/Emulator/EmulatorCanvas";
import { RomUploader } from "@/components/Upload/RomUploader";
import { localStorageService } from "@/services/storage";
import { useEmulatorStore } from "@/store/emulatorStore";
import { useGameStore } from "@/store/gameStore";
import type { RomFile } from "@/types/emulator";

const metrics = [
  { labelKey: "video", value: "240 x 160", icon: Gauge },
  { labelKey: "audio", value: "WebAudio", icon: Volume2 },
  { labelKey: "core", value: "mGBA / GBA.js", icon: Cpu },
  { labelKey: "saves", value: "IndexedDB", icon: Database },
] as const;

export function EmulatorWorkspace() {
  const t = useTranslations("Home");
  const setActiveRom = useEmulatorStore((state) => state.setActiveRom);
  const setMessage = useEmulatorStore((state) => state.setMessage);
  const upsertRecentRom = useGameStore((state) => state.upsertRecentRom);
  const setRecentRoms = useGameStore((state) => state.setRecentRoms);

  useEffect(() => {
    void localStorageService.getRecentRoms().then(setRecentRoms).catch(() => undefined);
  }, [setRecentRoms]);

  const handleRomReady = async (rom: RomFile) => {
    setActiveRom(rom);
    upsertRecentRom(rom);
    setMessage(t("messages.romLoaded", { name: rom.name }));
    void localStorageService.saveRom(rom).catch((event) => {
      setMessage(
        event instanceof Error
          ? t("messages.storeFailed", { message: event.message })
          : t("messages.storeFailedGeneric"),
      );
    });
  };

  return (
    <div className="workspace">
      <section className="page-heading">
        <div>
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1>{t("title")}</h1>
        </div>
        <div className="metric-strip" aria-label={t("runtimeCapabilities")}>
          {metrics.map((metric) => (
            <div className="metric" key={metric.labelKey}>
              <metric.icon size={16} aria-hidden="true" />
              <span>{t(`metrics.${metric.labelKey}`)}</span>
              <strong>{metric.value}</strong>
            </div>
          ))}
        </div>
      </section>

      <div className="workspace-grid">
        <EmulatorCanvas />
        <div className="support-panels">
          <RomUploader onRomReady={handleRomReady} />
          <RecentRoms />
        </div>
      </div>
    </div>
  );
}

function RecentRoms() {
  const t = useTranslations("Home.recent");
  const format = useFormatter();
  const recentRoms = useGameStore((state) => state.recentRoms);
  const setActiveRom = useEmulatorStore((state) => state.setActiveRom);

  return (
    <section className="panel recent-panel" aria-labelledby="recent-heading">
      <div className="panel-heading">
        <div>
          <h2 id="recent-heading">{t("title")}</h2>
          <p>{t("description")}</p>
        </div>
      </div>
      {recentRoms.length ? (
        <div className="recent-list">
          {recentRoms.map((rom) => (
            <button type="button" key={rom.id} className="recent-item" onClick={() => setActiveRom(rom)}>
              <span>{rom.name}</span>
              <small>{format.dateTime(new Date(rom.lastPlayedAt), { dateStyle: "medium" })}</small>
            </button>
          ))}
        </div>
      ) : (
        <p className="empty-copy">{t("empty")}</p>
      )}
    </section>
  );
}
