"use client";

import { Maximize2, Pause, Play, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { createAudioContext } from "@/components/Emulator/AudioManager";
import { GbajsRunner } from "@/components/Emulator/GbajsRunner";
import { configureCanvas } from "@/components/Emulator/VideoManager";
import { LoadButton } from "@/components/SaveState/LoadButton";
import { SaveButton } from "@/components/SaveState/SaveButton";
import { MobileControls } from "@/components/Controls/MobileControls";
import { useKeyboardControls } from "@/hooks/useKeyboardControls";
import { createEmulatorCore } from "@/services/mgbaService";
import { createSaveRecord, localStorageService } from "@/services/storage";
import { useEmulatorStore } from "@/store/emulatorStore";
import { useSaveStore } from "@/store/saveStore";

export function EmulatorCanvas() {
  const t = useTranslations("Emulator");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const gbajsStateApiRef = useRef<{
    saveState: () => unknown;
    loadState: (state: unknown) => void;
    pause: () => void;
    resume: () => void;
  } | null>(null);
  const [isBooting, setIsBooting] = useState(false);
  const [runtime, setRuntime] = useState<"none" | "mgba" | "gbajs">("none");

  const activeRom = useEmulatorStore((state) => state.activeRom);
  const core = useEmulatorStore((state) => state.core);
  const scale = useEmulatorStore((state) => state.scale);
  const status = useEmulatorStore((state) => state.status);
  const message = useEmulatorStore((state) => state.message);
  const error = useEmulatorStore((state) => state.error);
  const pressedButtons = useEmulatorStore((state) => state.pressedButtons);
  const setCore = useEmulatorStore((state) => state.setCore);
  const setStatus = useEmulatorStore((state) => state.setStatus);
  const setMessage = useEmulatorStore((state) => state.setMessage);
  const setError = useEmulatorStore((state) => state.setError);

  const setStates = useSaveStore((state) => state.setStates);
  const setSram = useSaveStore((state) => state.setSram);

  useKeyboardControls(Boolean(activeRom && (core || runtime === "gbajs")));

  useEffect(() => {
    if (!activeRom && !error) {
      setMessage(t("messages.idle"));
    }
  }, [activeRom, error, setMessage, t]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    configureCanvas(canvas);
  }, []);

  useEffect(() => {
    if (!activeRom || !canvasRef.current) return;

    let cancelled = false;
    let bootedCore: Awaited<ReturnType<typeof createEmulatorCore>> | null = null;

    const boot = async () => {
      setIsBooting(true);
      setStatus("loading-core");
      setError(null);
      setMessage(t("messages.loadingCore"));
      setCore(null);
      setRuntime("none");

      try {
        const audioContext = createAudioContext();
        const nextCore = await createEmulatorCore({
          canvas: canvasRef.current!,
          audioContext,
        });
        bootedCore = nextCore;

        if (cancelled) {
          nextCore.destroy();
          return;
        }

        await nextCore.loadRom(new Uint8Array(activeRom.data));

        const [sram, nextStates] = await Promise.all([
          localStorageService.getSramSave(activeRom.id),
          localStorageService.getStateSlots(activeRom.id),
        ]);

        if (sram) nextCore.importSram(new Uint8Array(sram.data));

        setCore(nextCore);
        setSram(sram ?? null);
        setStates(nextStates);
        nextCore.start();
        setStatus("running");
        setMessage(sram ? t("messages.loadedWithSram") : t("messages.loadedReady"));
      } catch (event) {
        if (event instanceof Error && event.message.includes("mGBA WASM assets are missing")) {
          const [sram, nextStates] = await Promise.all([
            localStorageService.getSramSave(activeRom.id),
            localStorageService.getStateSlots(activeRom.id),
          ]);
          setSram(sram ?? null);
          setStates(nextStates);
          setRuntime("gbajs");
          setError(null);
          setMessage(t("messages.fallback"));
          return;
        }

        setStatus("error");
        setError(event instanceof Error ? event.message : t("messages.bootFailed"));
      } finally {
        setIsBooting(false);
      }
    };

    void boot();

    return () => {
      cancelled = true;
      bootedCore?.destroy();
    };
  }, [activeRom, setCore, setError, setMessage, setSram, setStates, setStatus, t]);

  const saveSram = useCallback(async () => {
    if (!activeRom || (!core && runtime !== "gbajs")) return;

    const data = core?.exportSram();
    if (!data) {
      setMessage(runtime === "gbajs" ? t("messages.gbajsNoSram") : t("messages.coreNoSram"));
      return;
    }

    const record = createSaveRecord({
      romId: activeRom.id,
      kind: "sram",
      data,
    });

    await localStorageService.saveRecord(record);
    setSram(record);
    setMessage(t("messages.sramSaved"));
  }, [activeRom, core, runtime, setMessage, setSram, t]);

  useEffect(() => {
    if (!activeRom || (!core && runtime !== "gbajs")) return;

    const autoSaveId = window.setInterval(() => {
      void saveSram();
    }, 30000);

    return () => {
      window.clearInterval(autoSaveId);
    };
  }, [activeRom, core, runtime, saveSram]);

  const loadSram = async () => {
    if (!activeRom || !core) return;

    const record = await localStorageService.getSramSave(activeRom.id);
    if (!record) {
      setMessage(t("messages.noSram"));
      return;
    }

    core?.importSram(new Uint8Array(record.data));
    setSram(record);
    setMessage(t("messages.sramLoaded"));
  };

  const togglePlay = () => {
    if (!core && runtime !== "gbajs") return;

    if (status === "running") {
      core?.pause();
      if (runtime === "gbajs") gbajsStateApiRef.current?.pause();
      setStatus("paused");
      setMessage(t("messages.paused"));
      return;
    }

    core?.start();
    if (runtime === "gbajs") gbajsStateApiRef.current?.resume();
    setStatus("running");
    setMessage(t("messages.running"));
  };

  const reset = () => {
    if (runtime === "gbajs") {
      setRuntime("none");
      window.requestAnimationFrame(() => setRuntime("gbajs"));
      setMessage(t("messages.gbajsReset"));
      return;
    }

    core?.reset();
    setMessage(t("messages.coreReset"));
  };

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;

    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }

    await stageRef.current.requestFullscreen();
  };

  return (
    <div className="emulator-stack">
      <section className="panel emulator-panel" aria-label={t("screenAria")}>
        <div className="screen-toolbar">
          <div>
            <span className={`status-dot ${status}`} aria-hidden="true" />
            <span>{t(`status.${status}`)}</span>
          </div>
          <div className="toolbar-actions">
            <span className="toolbar-scale-label">{t("fit")}</span>
            <button type="button" className="icon-button" aria-label={t("fullscreen")} onClick={toggleFullscreen}>
              <Maximize2 size={16} />
            </button>
          </div>
        </div>

        <div className="handheld-shell" aria-label={t("videoOutput")}>
          <div className="handheld-body">
            <div ref={stageRef} className={`screen-stage scale-${scale}`}>
              {runtime === "gbajs" && activeRom ? (
                <GbajsRunner
                  romData={activeRom.data}
                  onStateReady={(api) => {
                    gbajsStateApiRef.current = api;
                  }}
                />
              ) : (
                <canvas ref={canvasRef} className="gba-screen" aria-label={t("videoOutput")} />
              )}
              {!activeRom ? (
                <div className="screen-empty">
                  <strong>{t("noRomTitle")}</strong>
                  <span>{t("noRomDescription")}</span>
                </div>
              ) : null}
              {isBooting ? <div className="screen-empty">{t("booting")}</div> : null}
            </div>
            <span className="handheld-logo" aria-hidden="true">
              GAME BOY ADVANCE
            </span>
            <span className={`power-light ${status}`} aria-hidden="true" />
            <MobileControls />
          </div>
        </div>

        <div className="runtime-bar">
          <p>{error ?? message}</p>
          {pressedButtons.length ? (
            <div className="pressed-buttons" aria-label={t("pressedButtons")}>
              {pressedButtons.map((button) => <span key={button}>{button}</span>)}
            </div>
          ) : null}
        </div>

        <div className="control-row">
          <button type="button" className="tool-button" onClick={togglePlay} disabled={!core && runtime !== "gbajs"}>
            {status === "running" ? <Pause size={16} /> : <Play size={16} />}
            {status === "running" ? t("pause") : t("run")}
          </button>
          <button type="button" className="tool-button" onClick={reset} disabled={!core && runtime !== "gbajs"}>
            <RotateCcw size={16} />
            {t("reset")}
          </button>
          <SaveButton onSave={saveSram} disabled={!core || runtime === "gbajs"} />
          <LoadButton onLoad={loadSram} disabled={!core || runtime === "gbajs"} />
        </div>
      </section>

    </div>
  );
}
