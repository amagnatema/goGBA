"use client";

import type { MouseEvent, PointerEvent, ReactNode, TouchEvent } from "react";
import { useCallback, useEffect } from "react";
import { useTranslations } from "next-intl";
import type { GbaButton } from "@/types/emulator";
import { useEmulatorStore } from "@/store/emulatorStore";

const dpad: Array<{ label: string; button: GbaButton; className: string }> = [
  { label: "Up", button: "UP", className: "dpad-up" },
  { label: "Left", button: "LEFT", className: "dpad-left" },
  { label: "Right", button: "RIGHT", className: "dpad-right" },
  { label: "Down", button: "DOWN", className: "dpad-down" },
];

const faceButtons: Array<{ label: string; button: GbaButton; className: string }> = [
  { label: "B", button: "B", className: "face-b" },
  { label: "A", button: "A", className: "face-a" },
];

const releaseTimers = new Map<GbaButton, number>();
const activeButtons = new Set<GbaButton>();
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

function dispatchGbaFallbackKey(button: GbaButton, pressed: boolean) {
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
}

type ControlInputButtonProps = {
  button: GbaButton;
  className: string;
  ariaLabel?: string;
  dataLabel?: string;
  children?: ReactNode;
};

function ControlInputButton({ button, className, ariaLabel, dataLabel, children }: ControlInputButtonProps) {
  const pressButton = useEmulatorStore((state) => state.pressButton);
  const releaseButton = useEmulatorStore((state) => state.releaseButton);

  useEffect(() => {
    return () => {
      const timer = releaseTimers.get(button);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        releaseTimers.delete(button);
      }
      if (activeButtons.has(button)) {
        activeButtons.delete(button);
        releaseButton(button);
      }
    };
  }, [button, releaseButton]);

  const press = useCallback(() => {
    window.clearTimeout(releaseTimers.get(button));
    releaseTimers.delete(button);
    if (activeButtons.has(button)) return;

    activeButtons.add(button);
    dispatchGbaFallbackKey(button, true);
    pressButton(button);
  }, [button, pressButton]);

  const releaseSoon = useCallback(() => {
    window.clearTimeout(releaseTimers.get(button));
    const releaseTimer = window.setTimeout(() => {
      if (activeButtons.has(button)) {
        activeButtons.delete(button);
        dispatchGbaFallbackKey(button, false);
        releaseButton(button);
      }
      releaseTimers.delete(button);
    }, 120);
    releaseTimers.set(button, releaseTimer);
  }, [button, releaseButton]);

  const releaseNow = useCallback(() => {
    window.clearTimeout(releaseTimers.get(button));
    releaseTimers.delete(button);
    if (!activeButtons.has(button)) return;

    activeButtons.delete(button);
    dispatchGbaFallbackKey(button, false);
    releaseButton(button);
  }, [button, releaseButton]);

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      press();
    },
    [press],
  );

  const handlePointerUp = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      releaseSoon();
    },
    [releaseSoon],
  );

  const handlePointerCancel = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      releaseNow();
    },
    [releaseNow],
  );

  const handleMouseDown = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      press();
    },
    [press],
  );

  const handleMouseUp = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      releaseSoon();
    },
    [releaseSoon],
  );

  const handleTouchStart = useCallback(
    (event: TouchEvent<HTMLButtonElement>) => {
      event.preventDefault();
      press();
    },
    [press],
  );

  const handleTouchEnd = useCallback(
    (event: TouchEvent<HTMLButtonElement>) => {
      event.preventDefault();
      releaseSoon();
    },
    [releaseSoon],
  );

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      press();
      releaseSoon();
    },
    [press, releaseSoon],
  );

  const handleContextMenu = useCallback((event: MouseEvent<HTMLButtonElement>) => event.preventDefault(), []);

  return (
    <button
      type="button"
      className={className}
      aria-label={ariaLabel}
      data-label={dataLabel}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
    >
      {children}
    </button>
  );
}

export function MobileControls() {
  const t = useTranslations("TouchControls");

  return (
    <section className="mobile-controls" aria-label={t("touchControls")}>
      <div className="shoulder-row" aria-label={t("shoulderButtons")}>
        <ControlInputButton button="L" className="control-pill">
          L
        </ControlInputButton>
        <ControlInputButton button="R" className="control-pill">
          R
        </ControlInputButton>
      </div>
      <div className="touch-grid">
        <div className="dpad" aria-label={t("directionalPad")}>
          {dpad.map((item) => (
            <ControlInputButton
              key={item.button}
              button={item.button}
              className={`control-button ${item.className}`}
              ariaLabel={t(item.label.toLowerCase())}
              dataLabel={t(item.label.toLowerCase()).toUpperCase()}
            />
          ))}
        </div>
        <div className="face-buttons" aria-label={t("actionButtons")}>
          {faceButtons.map((item) => (
            <ControlInputButton
              key={item.button}
              button={item.button}
              className={`control-button face ${item.className}`}
              ariaLabel={item.label}
              dataLabel={item.label}
            />
          ))}
        </div>
      </div>
      <div className="system-row" aria-label={t("systemButtons")}>
        <ControlInputButton button="SELECT" className="control-chip">
          {t("select")}
        </ControlInputButton>
        <ControlInputButton button="START" className="control-chip">
          {t("start")}
        </ControlInputButton>
      </div>
    </section>
  );
}
