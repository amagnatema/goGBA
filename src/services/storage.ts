import type { RomFile, SaveRecord } from "@/types/emulator";
import { deleteRom, getRecentRoms, getSramSave, getStateSlots, saveRecord, saveRom } from "./indexedDB";

export const localStorageService = {
  saveRom,
  deleteRom,
  getRecentRoms,
  saveRecord,
  getSramSave,
  getStateSlots,
};

export function createSaveRecord(input: {
  romId: string;
  kind: SaveRecord["kind"];
  data: Uint8Array;
  slot?: number;
  screenshot?: string;
}): SaveRecord {
  const now = new Date().toISOString();
  const slotPart = input.slot === undefined ? "auto" : input.slot;
  const data = input.data.slice().buffer;

  return {
    id: `${input.romId}:${input.kind}:${slotPart}`,
    romId: input.romId,
    kind: input.kind,
    slot: input.slot,
    data,
    screenshot: input.screenshot,
    createdAt: now,
    updatedAt: now,
  };
}

export type { RomFile, SaveRecord };
