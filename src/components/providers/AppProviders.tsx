"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_SETTINGS, load, save, type Settings } from "@/lib/client/storage";
import dynamic from "next/dynamic";

// Modals are code-split: their JS loads the first time one is opened, not with the page.
const HelpModal = dynamic(() => import("@/components/modals/HelpModal").then((m) => m.HelpModal), { ssr: false });
const SettingsModal = dynamic(() => import("@/components/modals/SettingsModal").then((m) => m.SettingsModal), { ssr: false });
const StatsModal = dynamic(() => import("@/components/modals/StatsModal").then((m) => m.StatsModal), { ssr: false });

export type ModalName = "help" | "settings" | "stats" | null;

type AppCtx = {
  settings: Settings;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  modal: ModalName;
  openModal: (m: ModalName) => void;
  toast: (message: string, ms?: number) => void;
  /** Set by the game when hard mode cannot be changed mid-game. */
  hardLocked: boolean;
  setHardLocked: (v: boolean) => void;
};

const Ctx = createContext<AppCtx | null>(null);

export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useApp outside AppProviders");
  return c;
}

function applyTheme(s: Settings) {
  const root = document.documentElement;
  const dark = s.theme === "dark" || (s.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("dark", dark);
  root.classList.toggle("hc", s.highContrast);
  root.classList.toggle("no-kbd", !s.keyboard);
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [modal, setModal] = useState<ModalName>(null);
  const [toasts, setToasts] = useState<{ id: number; message: string }[]>([]);
  const [hardLocked, setHardLocked] = useState(false);
  const idRef = useRef(0);
  // Modals mount on first open and then stay mounted (so closing keeps focus return working).
  const opened = useRef(new Set<string>());
  if (modal) opened.current.add(modal);

  useEffect(() => {
    setSettings(load("settings", DEFAULT_SETTINGS));
  }, []);

  useEffect(() => {
    applyTheme(settings);
    if (settings.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => applyTheme(settings);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [settings]);

  const setSetting = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      save("settings", next);
      return next;
    });
  }, []);

  const toast = useCallback((message: string, ms = 1800) => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, message }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), ms);
  }, []);

  const value = useMemo<AppCtx>(
    () => ({ settings, setSetting, modal, openModal: setModal, toast, hardLocked, setHardLocked }),
    [settings, setSetting, modal, toast, hardLocked],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <div aria-live="assertive" role="status" className="pointer-events-none fixed left-1/2 top-16 z-[70] flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col items-center gap-2 text-center">
        {toasts.map((t) => (
          <div key={t.id} className="toast rounded-xl bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-[var(--surface)] shadow-lg">
            {t.message}
          </div>
        ))}
      </div>
      {opened.current.has("help") ? <HelpModal open={modal === "help"} onClose={() => setModal(null)} /> : null}
      {opened.current.has("settings") ? <SettingsModal open={modal === "settings"} onClose={() => setModal(null)} /> : null}
      {opened.current.has("stats") ? <StatsModal open={modal === "stats"} onClose={() => setModal(null)} /> : null}
    </Ctx.Provider>
  );
}
