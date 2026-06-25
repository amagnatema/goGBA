import type { GbaButton } from "@/types/emulator";

export const KEYBOARD_MAP: Record<string, GbaButton> = {
  KeyW: "UP",
  KeyS: "DOWN",
  KeyA: "LEFT",
  KeyD: "RIGHT",
  KeyJ: "A",
  KeyK: "B",
  KeyU: "L",
  KeyI: "R",
  Enter: "START",
  Space: "SELECT",
  ArrowUp: "UP",
  ArrowDown: "DOWN",
  ArrowLeft: "LEFT",
  ArrowRight: "RIGHT",
};

export const CONTROL_HELP = [
  ["W", "UP"],
  ["S", "DOWN"],
  ["A", "LEFT"],
  ["D", "RIGHT"],
  ["J", "A"],
  ["K", "B"],
  ["U", "L"],
  ["I", "R"],
  ["Enter", "START"],
  ["Space", "SELECT"],
] as const;
