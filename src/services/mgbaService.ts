import type { EmulatorCore, EmulatorCoreFactory } from "@/types/emulator";

declare global {
  interface Window {
    createMgbaCore?: EmulatorCoreFactory;
  }
}

type CoreOptions = {
  canvas: HTMLCanvasElement;
  audioContext: AudioContext;
  onFrame?: () => void;
};

export async function createEmulatorCore(options: CoreOptions): Promise<EmulatorCore> {
  const factory = await loadMgbaFactory();

  if (factory) {
    return factory(options);
  }

  throw new Error("mGBA WASM assets are missing. Falling back to GBA.js runtime.");
}

async function loadMgbaFactory(): Promise<EmulatorCoreFactory | null> {
  if (typeof window === "undefined") return null;
  if (window.createMgbaCore) return window.createMgbaCore;

  try {
    const response = await fetch("/mgba.js", { method: "HEAD" });
    if (!response.ok) return null;

    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "/mgba.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load /mgba.js"));
      document.head.appendChild(script);
    });

    return window.createMgbaCore ?? null;
  } catch {
    return null;
  }
}
