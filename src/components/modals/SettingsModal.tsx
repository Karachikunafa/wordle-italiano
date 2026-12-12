"use client";
import Link from "next/link";
import { Modal, Toggle } from "@/components/ui/Modal";
import { useApp } from "@/components/providers/AppProviders";

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings, setSetting, hardLocked, toast } = useApp();
  return (
    <Modal open={open} onClose={onClose} title="Impostazioni">
      <Toggle
        label="Modalità difficile"
        description={
          hardLocked
            ? "Si può cambiare solo prima del primo tentativo."
            : "Gli indizi trovati (verdi e gialli) vanno usati nei tentativi successivi."
        }
        checked={settings.hard}
        disabled={hardLocked}
        onChange={(v) => {
          if (hardLocked) return toast("Puoi cambiarla solo all'inizio della partita");
          setSetting("hard", v);
        }}
      />
      <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] py-3">
        <div>
          <p className="font-semibold" id="theme-label">Tema</p>
          <p className="text-sm text-[var(--muted)]">Chiaro, scuro o come il dispositivo.</p>
        </div>
        <div role="radiogroup" aria-labelledby="theme-label" className="flex rounded-xl border border-[var(--line)] p-0.5 text-sm">
          {(
            [
              ["system", "Auto"],
              ["light", "Chiaro"],
              ["dark", "Scuro"],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={settings.theme === v}
              onClick={() => setSetting("theme", v)}
              className={`rounded-lg px-3 py-1.5 font-semibold ${settings.theme === v ? "bg-[var(--ink)] text-[var(--surface)]" : ""}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <Toggle
        label="Alto contrasto"
        description="Colori arancione e blu, pensati anche per chi ha difficoltà a distinguere verde e giallo."
        checked={settings.highContrast}
        onChange={(v) => setSetting("highContrast", v)}
      />
      <Toggle label="Suoni" description="Effetti sonori leggeri (disattivati di default)." checked={settings.sound} onChange={(v) => setSetting("sound", v)} />
      <Toggle label="Vibrazione" description="Feedback aptico sui dispositivi che lo supportano." checked={settings.vibration} onChange={(v) => setSetting("vibration", v)} />
      <Toggle label="Tastiera su schermo" description="Disattivala se usi una tastiera fisica." checked={settings.keyboard} onChange={(v) => setSetting("keyboard", v)} />
      <p className="mt-4 text-xs text-[var(--muted)]">
        Le impostazioni restano solo in questo browser. <Link href="/privacy" className="underline" onClick={onClose}>Privacy</Link>
      </p>
    </Modal>
  );
}
