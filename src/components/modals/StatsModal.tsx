"use client";
import Link from "next/link";
import { Modal } from "@/components/ui/Modal";
import { Countdown, StatsPanel } from "@/components/game/StatsPanel";

export function StatsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Statistiche">
      {open ? (
        <div className="space-y-5">
          <StatsPanel />
          <Countdown />
          <p className="text-sm text-[var(--muted)]">
            Le statistiche contano solo le parole del giorno e sono salvate in questo browser.{" "}
            <Link href="/classifica" className="font-semibold text-[var(--ink)] underline" onClick={onClose}>
              Classifica locale
            </Link>{" "}
            · <Link href="/blog/statistiche-e-serie" className="underline" onClick={onClose}>Come funzionano</Link>
          </p>
        </div>
      ) : null}
    </Modal>
  );
}
