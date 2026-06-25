"use client";

import { useEffect } from "react";
import { KEYBOARD_MAP } from "@/components/Controls/KeyboardMapper";
import { useEmulatorStore } from "@/store/emulatorStore";

export function useKeyboardControls(enabled: boolean): void {
  const pressButton = useEmulatorStore((state) => state.pressButton);
  const releaseButton = useEmulatorStore((state) => state.releaseButton);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const button = KEYBOARD_MAP[event.code];
      if (!button) return;

      event.preventDefault();
      pressButton(button);
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const button = KEYBOARD_MAP[event.code];
      if (!button) return;

      event.preventDefault();
      releaseButton(button);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [enabled, pressButton, releaseButton]);
}
