"use client";

import { useEffect } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { bytesToSize } from "@/utils/checksum";
import { localStorageService } from "@/services/storage";
import { useGameStore } from "@/store/gameStore";

export function LibraryView() {
  const t = useTranslations("Library");
  const format = useFormatter();
  const recentRoms = useGameStore((state) => state.recentRoms);
  const setRecentRoms = useGameStore((state) => state.setRecentRoms);

  useEffect(() => {
    void localStorageService.getRecentRoms().then(setRecentRoms).catch(() => undefined);
  }, [setRecentRoms]);

  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1>{t("title")}</h1>
        </div>
      </section>
      <section className="panel library-panel">
        {recentRoms.length ? (
          <div className="library-table">
            <div className="table-head">
              <span>{t("name")}</span>
              <span>{t("size")}</span>
              <span>{t("lastPlayed")}</span>
            </div>
            {recentRoms.map((rom) => (
              <div className="table-row" key={rom.id}>
                <strong>{rom.name}</strong>
                <span>{bytesToSize(rom.size)}</span>
                <span>{format.dateTime(new Date(rom.lastPlayedAt), { dateStyle: "medium", timeStyle: "short" })}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-copy">{t("empty")}</p>
        )}
      </section>
    </>
  );
}
