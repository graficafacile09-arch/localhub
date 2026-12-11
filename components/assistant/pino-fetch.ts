/**
 * LocalHub — client HTTP della chat di Pino.
 *
 * Un solo punto per parlare con /api/assistente:
 * - chiede lo streaming NDJSON (primo evento immediato, niente attesa muta);
 * - se la risposta è JSON (server senza streaming, proxy, test) la legge come
 *   prima: il contratto dei dati non cambia;
 * - restituisce sempre un `SearchResult` completo o lancia un errore leggibile.
 *
 * @module components/assistant/pino-fetch
 */

import type { SearchResult } from "@/lib/search-service";

/** Cronologia accettata dalla rotta (stesso contratto di sempre). */
export type MessaggioStoricoPino = {
  role: "user" | "assistant";
  content: string;
};

export type RispostaPino = SearchResult;

const TIPO_STREAMING = "application/x-ndjson";

const CHIAVE_SESSIONE_PINO = "pino-session-id";

/**
 * SessionId della conversazione: resta nel ref per tutta la vita del componente
 * e, se il browser lo consente, in sessionStorage (sopravvive al ricaricamento
 * della pagina). Se sessionStorage non è disponibile (privacy mode, SSR, quota),
 * usa solo il ref.
 */
export function sessionIdPino(ref: { current: string }): string {
  if (ref.current) return ref.current;

  let id: string | null = null;
  try {
    id = window.sessionStorage.getItem(CHIAVE_SESSIONE_PINO);
  } catch {
    id = null;
  }

  if (!id) {
    id = `ass-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      window.sessionStorage.setItem(CHIAVE_SESSIONE_PINO, id);
    } catch {
      // Storage non disponibile: il ref basta per questa sessione di pagina.
    }
  }

  ref.current = id;
  return id;
}

/**
 * Invia il messaggio e restituisce il risultato finale.
 * Gli eventi `stato` servono solo a tenere viva la connessione: l'interfaccia
 * mostra già il typing indicator, quindi non producono messaggi.
 */
/** Finestra anti-doppio invio: stesso testo entro questi ms viene ignorato. */
const FINESTRA_DUPLICATO_MS = 3_000;
let ultimoInvio: { testo: string; istante: number } | null = null;

/** True se l'ultimo messaggio dell'utente è identico a un invio recente. */
export function isDuplicatoRecente(testo: string, ora: number = Date.now()): boolean {
  const pulito = testo.trim();
  if (!ultimoInvio) {
    ultimoInvio = { testo: pulito, istante: ora };
    return false;
  }
  const duplicato =
    ultimoInvio.testo === pulito && ora - ultimoInvio.istante < FINESTRA_DUPLICATO_MS;
  if (!duplicato) ultimoInvio = { testo: pulito, istante: ora };
  return duplicato;
}

/** Posizione del percorso corrente nel sito (solo lato browser). */
export function paginaCorrentePino(): string | null {
  if (typeof window === "undefined") return null;
  return window.location.pathname || null;
}

/** Lingua scelta dal selettore (cookie `lh_lang`); l'italiano è il default. */
function linguaSelezionata(): string | null {
  if (typeof document === "undefined") return null;
  const valore = document.cookie.match(/(?:^|;\s*)lh_lang=([^;]+)/)?.[1];
  return valore ? decodeURIComponent(valore) : null;
}

export async function chiediAPino(input: {
  messaggi: MessaggioStoricoPino[];
  sessionId: string;
  currentPath?: string | null;
}): Promise<RispostaPino> {
  const response = await fetch("/api/assistente", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: `${TIPO_STREAMING}, application/json`,
      "x-pino-origine": "ui",
    },
    body: JSON.stringify({
      messages: input.messaggi,
      sessionId: input.sessionId,
      currentPath: input.currentPath ?? null,
      lingua: linguaSelezionata(),
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(
      (errData as { error?: string }).error ?? `Errore HTTP ${response.status}`
    );
  }

  const tipo = (response.headers.get("content-type") ?? "").toLowerCase();
  if (!tipo.includes(TIPO_STREAMING) || !response.body) {
    return (await response.json()) as RispostaPino;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let risultato: RispostaPino | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const righe = buffer.split("\n");
    // L'ultima riga può essere incompleta: resta nel buffer.
    buffer = righe.pop() ?? "";

    for (const riga of righe) {
      const pulita = riga.trim();
      if (!pulita) continue;

      let evento: unknown;
      try {
        evento = JSON.parse(pulita);
      } catch {
        continue;
      }
      if (!evento || typeof evento !== "object") continue;

      const record = evento as { type?: unknown };
      if (record.type === "risultato") {
        risultato = evento as RispostaPino;
      }
    }
  }

  if (!risultato) {
    throw new Error("Risposta dell'assistente incompleta.");
  }
  return risultato;
}
