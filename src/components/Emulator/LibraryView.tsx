"use client";

import { Plus, Play, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { bytesToSize } from "@/utils/checksum";
import { localStorageService } from "@/services/storage";
import { useEmulatorStore } from "@/store/emulatorStore";
import { useGameStore } from "@/store/gameStore";
import type { RomFile } from "@/types/emulator";
import { sha1 } from "@/utils/checksum";

const MAX_ROM_SIZE = 100 * 1024 * 1024;

export function LibraryView() {
  const t = useTranslations("Library");
  const format = useFormatter();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recentRoms = useGameStore((state) => state.recentRoms);
  const setRecentRoms = useGameStore((state) => state.setRecentRoms);
  const upsertRecentRom = useGameStore((state) => state.upsertRecentRom);
  const removeRecentRom = useGameStore((state) => state.removeRecentRom);
  const setActiveRom = useEmulatorStore((state) => state.setActiveRom);

  useEffect(() => {
    void localStorageService.getRecentRoms().then(setRecentRoms).catch(() => undefined);
  }, [setRecentRoms]);

  const playRom = async (rom: RomFile) => {
    const nextRom = {
      ...rom,
      lastPlayedAt: new Date().toISOString(),
    };

    setActiveRom(nextRom);
    upsertRecentRom(nextRom);
    await localStorageService.saveRom(nextRom);
    router.push("/emulator");
  };

  const importRom = async (file: File | undefined) => {
    if (!file) return;

    setError(null);
    setMessage(null);

    if (!file.name.toLowerCase().endsWith(".gba")) {
      setError(t("unsupported"));
      return;
    }

    if (file.size > MAX_ROM_SIZE) {
      setError(t("tooLarge", { size: bytesToSize(MAX_ROM_SIZE) }));
      return;
    }

    setIsReading(true);

    try {
      const data = await file.arrayBuffer();
      const checksum = await sha1(data);
      const now = new Date().toISOString();
      const rom: RomFile = {
        id: checksum,
        name: file.name,
        size: file.size,
        checksum,
        data,
        createdAt: now,
        lastPlayedAt: now,
      };

      await localStorageService.saveRom(rom);
      upsertRecentRom(rom);
      setMessage(t("imported", { name: file.name }));
      if (inputRef.current) inputRef.current.value = "";
    } catch (event) {
      setError(event instanceof Error ? event.message : t("readFailed"));
    } finally {
      setIsReading(false);
    }
  };

  const deleteRom = async (rom: RomFile) => {
    await localStorageService.deleteRom(rom.id);
    removeRecentRom(rom.id);
    setMessage(t("deleted", { name: rom.name }));
  };

  return (
    <div className="library-view">
      <section className="page-heading library-heading">
        <div>
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1>{t("title")}</h1>
        </div>
        <div className="library-heading-actions">
          <span>{recentRoms.length} ROM</span>
          <button type="button" className="icon-button library-add-button" aria-label={t("import")} onClick={() => inputRef.current?.click()}>
            <Plus size={22} />
          </button>
        </div>
      </section>

      <section
        className={`library-drop-zone ${isDragging ? "is-dragging" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          void importRom(event.dataTransfer.files[0]);
        }}
      >
        <input
          ref={inputRef}
          className="file-input"
          type="file"
          accept=".gba"
          aria-hidden="true"
          tabIndex={-1}
          onChange={(event) => void importRom(event.target.files?.[0])}
        />
        <div className="library-status-row">
          {isReading ? <p className="form-success">{t("reading")}</p> : null}
          {message ? <p className="form-success">{message}</p> : null}
          {error ? <p className="form-error">{error}</p> : null}
        </div>

        {recentRoms.length ? (
          <div className="library-card-grid" aria-label={t("title")}>
            {recentRoms.map((rom) => (
              <article className="library-card" key={rom.id}>
                <button type="button" className="library-card-main" aria-label={`${t("play")} ${rom.name}`} onClick={() => void playRom(rom)}>
                  <span className="library-card-art" aria-hidden="true">
                    <span>{rom.name.slice(0, 1).toUpperCase()}</span>
                  </span>
                  <span className="library-card-body">
                    <strong>{rom.name}</strong>
                    <span className="library-card-meta">{format.dateTime(new Date(rom.lastPlayedAt), { dateStyle: "medium", timeStyle: "short" })}</span>
                  </span>
                </button>
                <div className="library-card-footer">
                  <span className="library-size">{bytesToSize(rom.size)}</span>
                  <div className="library-card-actions">
                    <button type="button" className="library-play-button" onClick={() => void playRom(rom)}>
                      <Play size={14} />
                      {t("play")}
                    </button>
                    <button type="button" className="library-delete" aria-label={t("deleteAria", { name: rom.name })} onClick={() => void deleteRom(rom)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <button type="button" className="library-empty-card" onClick={() => inputRef.current?.click()}>
            <Plus size={24} />
            <span>{t("empty")}</span>
          </button>
        )}
      </section>
    </div>
  );
}
