"use client";

import { UploadCloud } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import type { RomFile } from "@/types/emulator";
import { bytesToSize, sha1 } from "@/utils/checksum";

const MAX_ROM_SIZE = 100 * 1024 * 1024;

type RomUploaderProps = {
  onRomReady: (rom: RomFile) => Promise<void>;
};

export function RomUploader({ onRomReady }: RomUploaderProps) {
  const t = useTranslations("Uploader");
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;

    setError(null);

    if (!file.name.toLowerCase().endsWith(".gba")) {
      setError(t("errors.unsupported"));
      return;
    }

    if (file.size > MAX_ROM_SIZE) {
      setError(t("errors.tooLarge"));
      return;
    }

    setIsReading(true);

    try {
      const data = await file.arrayBuffer();
      const checksum = await sha1(data);
      const now = new Date().toISOString();

      await onRomReady({
        id: checksum,
        name: file.name,
        size: file.size,
        checksum,
        data,
        createdAt: now,
        lastPlayedAt: now,
      });
    } catch (event) {
      setError(event instanceof Error ? event.message : t("errors.readFailed"));
    } finally {
      setIsReading(false);
    }
  };

  return (
    <section
      className={`uploader ${isDragging ? "is-dragging" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        void handleFile(event.dataTransfer.files[0]);
      }}
    >
      <input
        ref={inputRef}
        className="file-input"
        type="file"
        accept=".gba"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
      <div className="upload-mark" aria-hidden="true">
        <UploadCloud size={24} />
      </div>
      <div className="upload-copy">
        <h2>{t("title")}</h2>
        <p>{t("description", { size: bytesToSize(MAX_ROM_SIZE) })}</p>
      </div>
      <button type="button" className="primary-button" onClick={() => inputRef.current?.click()}>
        {isReading ? t("reading") : t("choose")}
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </section>
  );
}
