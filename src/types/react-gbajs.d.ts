declare module "react-gbajs" {
  import type { ComponentType, Context, Ref } from "react";

  export type GbaJsLogLevel = "error" | "warn" | "stub" | "info";

  export type GbaJsContextValue = {
    gba?: {
      paused?: boolean;
      keypad?: {
        A: number;
        B: number;
        SELECT: number;
        START: number;
        RIGHT: number;
        LEFT: number;
        UP: number;
        DOWN: number;
        R: number;
        L: number;
        currentDown: number;
        KEYCODE_LEFT: number;
        KEYCODE_UP: number;
        KEYCODE_RIGHT: number;
        KEYCODE_DOWN: number;
        KEYCODE_START: number;
        KEYCODE_SELECT: number;
        KEYCODE_A: number;
        KEYCODE_B: number;
        KEYCODE_L: number;
        KEYCODE_R: number;
      };
      pause?: () => void;
      runStable?: () => void;
      freeze?: () => unknown;
      defrost?: (state: unknown) => void;
    };
    clearGbaInstance: () => void;
    canvasRef: Ref<HTMLCanvasElement>;
    play: (options: { newRomBuffer?: Uint8Array; restoreState?: unknown }) => boolean;
    saveState: () => unknown;
  };

  export const GbaContext: Context<GbaJsContextValue>;
  export const GbaProvider: ComponentType<{ children?: React.ReactNode }>;

  const ReactGbaJs: ComponentType<{
    onFpsReported?: (fps: number) => void;
    scale?: number;
    volume?: number;
    watchLogLevels?: Partial<Record<GbaJsLogLevel, boolean>>;
    onLogReceived?: (level: GbaJsLogLevel, message: string) => void;
  }>;

  export default ReactGbaJs;
}
