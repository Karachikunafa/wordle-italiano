"use client";
import Link from "next/link";
import { Modal } from "@/components/ui/Modal";
import { Tiles } from "@/components/game/Tiles";

export function HelpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Come si gioca">
      <div className="space-y-3 text-[0.95rem]">
        <p>
          Indovina la <strong>parola di 5 lettere</strong> in <strong>6 tentativi</strong>. Ogni tentativo deve essere una parola
          italiana valida. Gli accenti non si digitano: <em>città</em> si scrive CITTA.
        </p>
        <p>Dopo ogni tentativo il colore delle caselle ti dice quanto sei vicino:</p>
        <Tiles word="CARTE" states="caaaa" animate={open} />
        <p>
          <strong>C</strong> è nella parola e nella <strong>posizione giusta</strong> (verde, con una lineetta in basso).
        </p>
        <Tiles word="PIANO" states="apaaa" animate={open} />
        <p>
          <strong>I</strong> è nella parola ma in <strong>un&apos;altra posizione</strong> (ambra, con un pallino in alto).
        </p>
        <Tiles word="LUNGO" states="aaaaa" animate={open} />
        <p>
          Nessuna di queste lettere è nella parola (grigio). Le lettere ripetute seguono la stessa logica: ogni copia viene colorata
          solo se ce n&apos;è una corrispondente nella soluzione.
        </p>
        <p className="rounded-xl bg-[var(--surface)] p-3 text-sm">
          C&apos;è una <strong>nuova parola ogni giorno a mezzanotte</strong> (ora italiana), uguale per tutti. Alla fine scopri
          definizione, esempio ed etimologia della parola.
        </p>
        <p className="text-sm">
          Vuoi saperne di più? Leggi la <Link href="/blog/come-si-gioca" className="underline" onClick={onClose}>guida completa</Link>{" "}
          o allenati con la <Link href="/gioca-illimitato" className="underline" onClick={onClose}>modalità illimitata</Link>.
        </p>
        <button type="button" onClick={onClose} className="w-full rounded-xl bg-[var(--brand)] px-4 py-3 font-semibold text-white">
          Inizia a giocare
        </button>
      </div>
    </Modal>
  );
}
