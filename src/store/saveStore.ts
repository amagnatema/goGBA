"use client";

import { create } from "zustand";
import type { SaveRecord } from "@/types/emulator";

type SaveState = {
  states: SaveRecord[];
  sram: SaveRecord | null;
  setStates: (states: SaveRecord[]) => void;
  setSram: (sram: SaveRecord | null) => void;
  upsertState: (state: SaveRecord) => void;
};

export const useSaveStore = create<SaveState>((set) => ({
  states: [],
  sram: null,
  setStates: (states) => set({ states }),
  setSram: (sram) => set({ sram }),
  upsertState: (nextState) =>
    set((state) => ({
      states: [
        nextState,
        ...state.states.filter(
          (item) => !(item.romId === nextState.romId && item.slot === nextState.slot),
        ),
      ],
    })),
}));
