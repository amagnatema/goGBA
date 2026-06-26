"use client";

import { create } from "zustand";
import type { RomFile } from "@/types/emulator";

type GameState = {
  recentRoms: RomFile[];
  setRecentRoms: (roms: RomFile[]) => void;
  upsertRecentRom: (rom: RomFile) => void;
  removeRecentRom: (romId: string) => void;
};

export const useGameStore = create<GameState>((set) => ({
  recentRoms: [],
  setRecentRoms: (recentRoms) => set({ recentRoms }),
  upsertRecentRom: (rom) =>
    set((state) => ({
      recentRoms: [rom, ...state.recentRoms.filter((item) => item.id !== rom.id)].slice(0, 12),
    })),
  removeRecentRom: (romId) =>
    set((state) => ({
      recentRoms: state.recentRoms.filter((item) => item.id !== romId),
    })),
}));
