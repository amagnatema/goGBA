"use client";

import ReactGbaJs, { GbaContext, type GbaJsContextValue, type GbaJsLogLevel } from "react-gbajs";
import { useTranslations } from "next-intl";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { GbaButton } from "@/types/emulator";
import { useEmulatorStore } from "@/store/emulatorStore";

type GbajsRunnerProps = {
  romData: ArrayBuffer;
  scale: 1 | 2 | 3 | "fit";
  onStateReady: (api: {
    saveState: () => unknown;
    loadState: (state: unknown) => void;
    pause: () => void;
    resume: () => void;
  }) => void;
};

type GbaInstance = GbaJsContextValue["gba"];
type GbaKeypad = NonNullable<NonNullable<GbaInstance>["keypad"]>;
type SramSavedataInstance = {
  view: DataView;
  buffer: ArrayBuffer;
  writePending?: boolean;
  store8?: (offset: number, value: number) => void;
  store16?: (offset: number, value: number) => void;
  store32?: (offset: number, value: number) => void;
};
type MemoryViewConstructor = {
  new (memory: ArrayBuffer, offset?: number): SramSavedataInstance;
  call(instance: SramSavedataInstance, memory: ArrayBuffer, offset?: number): void;
  prototype: SramSavedataInstance;
};

declare global {
  interface Window {
    MemoryView?: MemoryViewConstructor;
    SRAMSavedata?: MemoryViewConstructor;
    __gogbaDebug?: {
      keypadCurrentDown?: number;
      lastButton?: GbaButton;
      lastPressed?: boolean;
      pressedButtons?: GbaButton[];
      bridgeReady?: boolean;
      virtualKeyCode?: number;
    };
  }
}

const gbaButtonNames: Record<GbaButton, keyof GbaKeypad> = {
  A: "A",
  B: "B",
  SELECT: "SELECT",
  START: "START",
  RIGHT: "RIGHT",
  LEFT: "LEFT",
  UP: "UP",
  DOWN: "DOWN",
  R: "R",
  L: "L",
};

const gbaFallbackKeyCodes: Record<GbaButton, number> = {
  A: 90,
  B: 88,
  SELECT: 220,
  START: 13,
  RIGHT: 39,
  LEFT: 37,
  UP: 38,
  DOWN: 40,
  R: 83,
  L: 65,
};

function getKeypad(gba: GbaInstance) {
  return gba?.keypad;
}

function dispatchVirtualKey(button: GbaButton, pressed: boolean) {
  if (typeof window === "undefined") return;

  const keyCode = gbaFallbackKeyCodes[button];
  const event = new KeyboardEvent(pressed ? "keydown" : "keyup", {
    bubbles: true,
    cancelable: true,
  });

  Object.defineProperties(event, {
    keyCode: { get: () => keyCode },
    which: { get: () => keyCode },
  });

  window.dispatchEvent(event);
  window.__gogbaDebug = {
    ...window.__gogbaDebug,
    lastButton: button,
    lastPressed: pressed,
    virtualKeyCode: keyCode,
  };
}

function setButton(gba: GbaInstance, button: GbaButton, pressed: boolean) {
  const keypad = getKeypad(gba);
  const keyName = gbaButtonNames[button];
  const bit = keypad?.[keyName];

  if (!keypad || typeof bit !== "number") return;

  if (pressed) {
    keypad.currentDown &= ~(1 << bit);
  } else {
    keypad.currentDown |= 1 << bit;
  }

  if (typeof window !== "undefined") {
    window.__gogbaDebug = {
      ...window.__gogbaDebug,
      keypadCurrentDown: keypad.currentDown,
      lastButton: button,
      lastPressed: pressed,
    };
  }
}

function configureKeyboard(gba: GbaInstance) {
  const keypad = getKeypad(gba);
  if (!keypad) return;

  keypad.KEYCODE_UP = 87;
  keypad.KEYCODE_DOWN = 83;
  keypad.KEYCODE_LEFT = 65;
  keypad.KEYCODE_RIGHT = 68;
  keypad.KEYCODE_A = 74;
  keypad.KEYCODE_B = 75;
  keypad.KEYCODE_L = 85;
  keypad.KEYCODE_R = 73;
  keypad.KEYCODE_START = 13;
  keypad.KEYCODE_SELECT = 32;
}

function ensureSramSavedataShim() {
  if (typeof window === "undefined" || window.SRAMSavedata) return;

  const MemoryViewConstructor = window.MemoryView;
  if (!MemoryViewConstructor) return;
  const MemoryView = MemoryViewConstructor;

  function SRAMSavedata(this: SramSavedataInstance, size: number) {
    MemoryView.call(this, new ArrayBuffer(size), 0);
    this.writePending = false;
  }

  SRAMSavedata.prototype = Object.create(MemoryView.prototype) as SramSavedataInstance;
  SRAMSavedata.prototype.constructor = SRAMSavedata;
  SRAMSavedata.prototype.store8 = function store8(offset: number, value: number) {
    this.view.setInt8(offset, value);
    this.writePending = true;
  };
  SRAMSavedata.prototype.store16 = function store16(offset: number, value: number) {
    this.view.setInt16(offset, value, true);
    this.writePending = true;
  };
  SRAMSavedata.prototype.store32 = function store32(offset: number, value: number) {
    this.view.setInt32(offset, value, true);
    this.writePending = true;
  };

  window.SRAMSavedata = SRAMSavedata as unknown as MemoryViewConstructor;
}

function sendButton(gba: GbaInstance, button: GbaButton, pressed: boolean) {
  if (gba) {
    setButton(gba, button, pressed);
    return;
  }

  dispatchVirtualKey(button, pressed);
}

export function GbajsRunner({ romData, scale, onStateReady }: GbajsRunnerProps) {
  const t = useTranslations("Emulator.messages");
  const { gba, play } = useContext(GbaContext);
  const [fps, setFps] = useState<number | null>(null);
  const hasPlayedRef = useRef(false);
  const mountedRef = useRef(true);
  const lastFpsUpdateRef = useRef(0);
  const gbaRef = useRef<GbaInstance>(gba);
  const playRef = useRef(play);
  const setStatus = useEmulatorStore((state) => state.setStatus);
  const setMessage = useEmulatorStore((state) => state.setMessage);
  const setError = useEmulatorStore((state) => state.setError);
  const setInputBridge = useEmulatorStore((state) => state.setInputBridge);
  const pressedButtons = useEmulatorStore((state) => state.pressedButtons);

  const emulatorScale = useMemo(() => (scale === "fit" ? 3 : scale), [scale]);
  const fpsText = fps === null || !Number.isFinite(fps) ? "FPS --" : `FPS ${Math.round(fps)}`;

  const deferUpdate = useCallback((update: () => void) => {
    window.requestAnimationFrame(() => {
      if (mountedRef.current) update();
    });
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    playRef.current = play;
  }, [play]);

  useEffect(() => {
    gbaRef.current = gba;
    configureKeyboard(gba);
  }, [gba]);

  useEffect(() => {
    if (hasPlayedRef.current) return;

    hasPlayedRef.current = true;
    setStatus("loading-core");
    setMessage(t("gbajsStarting"));

    const bootId = window.setTimeout(() => {
      try {
        ensureSramSavedataShim();

        const ok = playRef.current({
          newRomBuffer: new Uint8Array(romData),
        });

        if (!ok) {
          setStatus("error");
          setError(t("gbajsRefused"));
          return;
        }

        setStatus("running");
        setMessage(t("gbajsRunning"));
      } catch (event) {
        setStatus("error");
        setError(event instanceof Error ? event.message : t("gbajsStartFailed"));
      }
    }, 0);

    return () => {
      window.clearTimeout(bootId);
      gbaRef.current?.pause?.();
      hasPlayedRef.current = false;
    };
  }, [romData, setError, setMessage, setStatus, t]);

  useEffect(() => {
    setInputBridge({
      pressButton: (button) => sendButton(gbaRef.current, button, true),
      releaseButton: (button) => sendButton(gbaRef.current, button, false),
    });
    if (typeof window !== "undefined") {
      window.__gogbaDebug = {
        ...window.__gogbaDebug,
        bridgeReady: true,
      };
    }

    return () => {
      setInputBridge(null);
      if (typeof window !== "undefined") {
        window.__gogbaDebug = {
          ...window.__gogbaDebug,
          bridgeReady: false,
        };
      }
    };
  }, [setInputBridge]);

  useEffect(() => {
    onStateReady({
      saveState: () => {
        const nextGba = gbaRef.current;
        if (!nextGba || typeof nextGba.freeze !== "function") {
          return null;
        }

        return nextGba.freeze();
      },
      loadState: (state) => {
        const nextGba = gbaRef.current;
        if (!nextGba || typeof nextGba.defrost !== "function") {
          return;
        }

        const ok = playRef.current({ restoreState: state });
        if (ok) {
          setStatus("running");
          setMessage(t("stateLoadedShort"));
        }
      },
      pause: () => gbaRef.current?.pause?.(),
      resume: () => gbaRef.current?.runStable?.(),
    });
  }, [onStateReady, setMessage, setStatus, t]);

  useEffect(() => {
    const active = new Set(pressedButtons);
    const allButtons: GbaButton[] = ["UP", "DOWN", "LEFT", "RIGHT", "A", "B", "L", "R", "START", "SELECT"];

    if (gba) {
      for (const button of allButtons) {
        setButton(gba, button, active.has(button));
      }
    }

    if (typeof window !== "undefined") {
      window.__gogbaDebug = {
        ...window.__gogbaDebug,
        keypadCurrentDown: getKeypad(gba)?.currentDown ?? window.__gogbaDebug?.keypadCurrentDown,
        pressedButtons,
      };
    }
  }, [gba, pressedButtons]);

  const handleLog = useCallback(
    (level: GbaJsLogLevel, message: string) => {
      if (level === "error") {
        deferUpdate(() => setError(message));
      }
    },
    [deferUpdate, setError],
  );

  const handleFps = useCallback(
    (nextFps: number) => {
      const now = Date.now();
      if (now - lastFpsUpdateRef.current < 1000) return;
      lastFpsUpdateRef.current = now;

      deferUpdate(() => setFps(Number.isFinite(nextFps) ? nextFps : null));
    },
    [deferUpdate],
  );

  return (
    <div className="gbajs-frame">
      <ReactGbaJs
        scale={emulatorScale}
        volume={0.85}
        onFpsReported={handleFps}
        onLogReceived={handleLog}
        watchLogLevels={{ error: true, warn: true }}
      />
      <span className="fps-meter">{fpsText}</span>
    </div>
  );
}
