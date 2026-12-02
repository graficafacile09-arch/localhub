"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { haCookieSessioneSupabase } from "@/lib/browser/cookies";

type StatoPreferiti = {
  /** True se la sessione attiva è dell'Area Clienti. */
  autenticato: boolean;
  /** Chiavi `tipo:id` dei preferiti dell'utente corrente. */
  chiavi: Set<string>;
  /** Aggiorna lo stato locale DOPO la conferma del server. */
  segna: (chiave: string, attivo: boolean) => void;
};

const PreferitiContext = createContext<StatoPreferiti | null>(null);

/** Legge lo stato dei preferiti (null se il provider non è montato). */
export function usePreferiti(): StatoPreferiti | null {
  return useContext(PreferitiContext);
}

/**
 * Stato dei preferiti lato CLIENT per le pagine pubbliche.
 *
 * Prima ogni pagina pubblica chiamava `getStatoPreferitiPerPagina()` nel
 * rendering server: `cookies()` la rendeva dinamica, quindi nessuna pagina
 * poteva essere statica o ISR (anche quando il contenuto è identico per tutti).
 *
 * Ora:
 * - un visitatore anonimo non fa NESSUNA chiamata (nessun cookie di sessione
 *   Supabase nel browser);
 * - un utente loggato fa UNA sola richiesta leggera a
 *   `/api/cliente/preferiti/chiavi` e i cuori si allineano da soli.
 *
 * Il contenuto della pagina resta identico per tutti: i preferiti sono
 * un'informazione personale che non appartiene al documento pubblico.
 */
export default function PreferitiProvider({ children }: { children: ReactNode }) {
  const [autenticato, setAutenticato] = useState(false);
  const [chiavi, setChiavi] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    // Nessun cookie di sessione → anonimo, zero richieste di rete.
    if (!haCookieSessioneSupabase()) return;

    let attivo = true;

    void (async () => {
      try {
        const risposta = await fetch("/api/cliente/preferiti/chiavi", {
          cache: "no-store",
          headers: { accept: "application/json" },
        });
        if (!risposta.ok) return;

        const dati = (await risposta.json()) as {
          autenticato?: boolean;
          chiavi?: string[];
        };
        if (!attivo) return;

        setAutenticato(Boolean(dati.autenticato));
        setChiavi(new Set(dati.chiavi ?? []));
      } catch {
        // Rete non disponibile: i cuori restano nello stato neutro.
      }
    })();

    return () => {
      attivo = false;
    };
  }, []);

  const segna = useCallback((chiave: string, attivo: boolean) => {
    setChiavi((precedenti) => {
      const prossime = new Set(precedenti);
      if (attivo) prossime.add(chiave);
      else prossime.delete(chiave);
      return prossime;
    });
  }, []);

  const valore = useMemo<StatoPreferiti>(
    () => ({ autenticato, chiavi, segna }),
    [autenticato, chiavi, segna],
  );

  return (
    <PreferitiContext.Provider value={valore}>
      {children}
    </PreferitiContext.Provider>
  );
}
