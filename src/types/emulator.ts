export type EmulatorStatus =
  | "idle"
  | "loading-core"
  | "missing-core"
  | "ready"
  | "running"
  | "paused"
  | "error";

export type GbaButton =
  | "UP"
  | "DOWN"
  | "LEFT"
  | "RIGHT"
  | "A"
  | "B"
  | "L"
  | "R"
  | "START"
  | "SELECT";

export type RomFile = {
  id: string;
  name: string;
  size: number;
  checksum: string;
  data: ArrayBuffer;
  createdAt: string;
  lastPlayedAt: string;
};

export type SaveRecord = {
  id: string;
  romId: string;
  kind: "sram" | "state";
  slot?: number;
  data: ArrayBuffer;
  screenshot?: string;
  createdAt: string;
  updatedAt: string;
};

export type SaveSlot = {
  slot: number;
  label: string;
  save?: SaveRecord;
};

export type EmulatorCore = {
  loadRom(data: Uint8Array): Promise<void>;
  start(): void;
  pause(): void;
  reset(): void;
  destroy(): void;
  pressButton(button: GbaButton): void;
  releaseButton(button: GbaButton): void;
  exportSram(): Uint8Array | null;
  importSram(data: Uint8Array): void;
  saveState(): Uint8Array | null;
  loadState(data: Uint8Array): void;
};

export type EmulatorCoreFactory = (options: {
  canvas: HTMLCanvasElement;
  audioContext: AudioContext;
  onFrame?: () => void;
}) => Promise<EmulatorCore>;
