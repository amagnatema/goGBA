"use client";

import { create } from "zustand";
import type { EmulatorCore, EmulatorStatus, GbaButton, RomFile } from "@/types/emulator";

type EmulatorState = {
  status: EmulatorStatus;
  activeRom: RomFile | null;
  core: EmulatorCore | null;
  inputBridge: {
    pressButton: (button: GbaButton) => void;
    releaseButton: (button: GbaButton) => void;
  } | null;
  scale: 1 | 2 | 3 | "fit";
  pressedButtons: GbaButton[];
  message: string;
  error: string | null;
  setStatus: (status: EmulatorStatus) => void;
  setActiveRom: (rom: RomFile | null) => void;
  setCore: (core: EmulatorCore | null) => void;
  setInputBridge: (bridge: EmulatorState["inputBridge"]) => void;
  setScale: (scale: EmulatorState["scale"]) => void;
  setMessage: (message: string) => void;
  setError: (error: string | null) => void;
  pressButton: (button: GbaButton) => void;
  releaseButton: (button: GbaButton) => void;
};

export const useEmulatorStore = create<EmulatorState>((set, get) => ({
  status: "idle",
  activeRom: null,
  core: null,
  inputBridge: null,
  scale: "fit",
  pressedButtons: [],
  message: "",
  error: null,
  setStatus: (status) => set({ status }),
  setActiveRom: (activeRom) => set({ activeRom }),
  setCore: (core) => set({ core }),
  setInputBridge: (inputBridge) => set({ inputBridge }),
  setScale: (scale) => set({ scale }),
  setMessage: (message) => set({ message }),
  setError: (error) => set({ error }),
  pressButton: (button) => {
    const { core, inputBridge, pressedButtons } = get();
    core?.pressButton(button);
    inputBridge?.pressButton(button);
    if (!pressedButtons.includes(button)) {
      set({ pressedButtons: [...pressedButtons, button] });
    }
  },
  releaseButton: (button) => {
    const { core, inputBridge, pressedButtons } = get();
    core?.releaseButton(button);
    inputBridge?.releaseButton(button);
    set({ pressedButtons: pressedButtons.filter((item) => item !== button) });
  },
}));
