/**
 * LocalHub — API Route: /api/assistente
 *
 * Endpoint dell'Assistente AI pubblico di Radici Calabria (Pino).
 * Riceve la cronologia recente della conversazione e restituisce la risposta
 * intelligente (comprensione intento + retrieval + ragionamento).
 *
 * Request body:
 *   { messages: [{ role: "user" | "assistant", content: string }], sessionId?: string }
 *
 * Response (200):
 *   JSON:    { risposta, negozi, prodotti, processingMs, source, lingua }
 *   NDJSON:  {"type":"stato","fase":"ricerca"} + {"type":"risultato", ...}
 *            (solo se il client invia `Accept: application/x-ndjson`)
 *
 * Garanzie di questa rotta:
 * - nessun 500 e nessun 504 per colpa dell'AI: oltre la scadenza o in caso di
 *   errore si usa la ricerca classica (`lib/search-service.ts`) e si risponde
 *   comunque 200 con risultati reali (`lib/assistente/degradazione.ts`);
 * - `maxDuration` esplicito: la funzione ha il tempo di completare il
 *   fallback senza essere troncata dalla piattaforma;
 * - lo streaming è opt-in: il contratto JSON storico resta invariato per
 *   eventuali altri consumer.
 *
 * NOTA: /api/search resta invariato (altri consumer); questo endpoint viene
 * usato dai componenti della chat (AssistantChat, AssistantPanel).
 *
 * @module app/api/assistente/route
 */

import { NextResponse, after } from "next/server";
import {
  chatConAssistente,
  type MessaggioAssistente,
  type RispostaAssistente,
} from "@/lib/assistente";
import { costruisciContestoDinamicoPino } from "@/lib/assistente/contesto-dinamico";
import { prendiOsservazioneTier0 } from "@/lib/assistente/shadow/integrazione";
import { rilevaLinguaConversazionePino } from "@/lib/assistente/understanding";
import { LINGUE_PINO_TRADOTTE, traduciRispostaPino } from "@/lib/assistente/traduzione-risposta";
import { checkRateLimit } from "@/lib/rate-limiter";
import {
  calcolaEsitoTurnoPino,
  registraTurnoPino,
} from "@/lib/assistente/telemetria";
import {
  conScadenzaPino,
  rispostaDegradataPino,
  rispostaIndisponibilePino,
} from "@/lib/assistente/degradazione";
import {
  componiDomandaConSessionePino,
  recuperaSessionePino,
  salvaSessionePino,
  sembraContinuazionePino,
  sessionIdValidoPino,
  type SessionePino,
} from "@/lib/assistente/sessione";

// Durata massima della funzione: senza questa dichiarazione vale il default
// della piattaforma e una chiamata Gemini lenta diventa un 504.
export const maxDuration = 60;

// ─── Rate limit CONDIVISO DB-backed per IP (guardia anti-abuso) ────────────
// L'endpoint è pubblico e ogni messaggio consuma token Gemini (chiave con
// quota giornaliera): limitiamo le richieste per IP con il meccanismo
// condiviso (contatore su scan_log via lib/rate-limiter.ts, `checkRateLimit`).
// Il contatore vive sul DB, non in memoria: è condiviso tra le istanze
// serverless e sopravvive ai cold start.
const MAX_PER_MINUTO = 20;
const MAX_PER_ORA = 120;

/** Oltre questa soglia il percorso AI viene abbandonato: meglio risultati
 *  reali dalla ricerca classica che un'attesa infinita. */
const SCADENZA_PERCORSO_AI_MS = 25_000;

/** Content-Type dello stream opt-in (una riga JSON per evento). */
const TIPO_STREAMING = "application/x-ndjson";

/** Lingue del sito accettate da Pino (la lingua scelta dall'utente). */
type LinguaPino = "it" | "en" | "fr" | "de" | "es" | "pl" | "cs" | "ro" | "vi" | "ko" | "pt" | "zh" | "th" | null;

function linguaSupportataPino(valore: unknown): LinguaPino {
  return typeof valore === "string" && LINGUE_PINO_TRADOTTE.includes(valore) ? (valore as LinguaPino) : null;
}

/**
 * Traduce la risposta testuale nella lingua richiesta (vedi LINGUE_PINO_TRADOTTE). Sul
 * percorso deterministico la risposta è già in italiano, quindi la traduzione
 * vale per qualunque sorgente: LLM, scheda prodotto, stagionalità, chip.
 */
async function traduciEsito(
  risultato: RispostaAssistente,
  linguaRichiesta: LinguaPino,
): Promise<RispostaAssistente> {
  // LINGUE_PINO_TRADOTTE è la stessa lista usata da traduciRispostaPino:
  // una sola fonte, così una lingua nuova non resta in italiano.
  if (!linguaRichiesta || !LINGUE_PINO_TRADOTTE.includes(linguaRichiesta)) {
    return risultato;
  }
  const risposta = await traduciRispostaPino(risultato.risposta, linguaRichiesta);
  return { ...risultato, risposta };
}

function ipRichiedente(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
}

function vuoleStreaming(request: Request): boolean {
  return (request.headers.get("accept") ?? "")
    .toLowerCase()
    .includes(TIPO_STREAMING);
}

/**
 * Percorso AI con degradazione controllata. Non lancia mai.
 *
 * 0. contesto dinamico: prima della chiamata AI il server interroga il motore
 *    di ricerca TRADIZIONALE con il messaggio dell'utente e allega i risultati
 *    reali (nomi, prezzi, negozi, disponibilità). La ricerca ha un proprio
 *    timeout e try/catch: se il database è lento o giù, il messaggio originale
 *    parte comunque, senza blocco di contesto.
 * 1. entro la scadenza: risposta dell'orchestratore Pino (invariata);
 * 2. timeout o errore: ricerca classica + messaggio preconfezionato;
 * 3. anche la ricerca classica fallisce: messaggio minimo di indisponibilità.
 *
 * `dalPercorsoAI` dice se il risultato arriva davvero dall'orchestratore:
 * solo in quel caso la route schedula l'osservazione Shadow Tier 0.
 */
async function rispostaPino(
  messaggi: MessaggioAssistente[],
  currentPath: string | null,
  lingua: "it" | "en" | null = null,
  linguaRichiesta: LinguaPino = null
): Promise<{
  risultato: RispostaAssistente;
  dalPercorsoAI: boolean;
  msContesto: number | null;
}> {
  let msContesto: number | null = null;
  // Scadenza unica: al termine la chiamata AI viene interrotta davvero, anche
  // in fallback, invece di continuare a consumare tempo sulla funzione.
  const controller = new AbortController();
  const scadenzaId = setTimeout(() => controller.abort(), SCADENZA_PERCORSO_AI_MS);
  try {
    // La ricerca tradizionale conta nella scadenza complessiva della rotta: un
    // database lento non deve sommare il proprio ritardo a quello dell'AI.
    const esito = await conScadenzaPino(
      (async () => {
        const inizioContesto = Date.now();
        const contesto = await costruisciContestoDinamicoPino(messaggi);
        msContesto = Date.now() - inizioContesto;
        return chatConAssistente(messaggi, {
          contestoDatabase: contesto?.blocco ?? null,
          currentPath,
          lingua,
          linguaRichiesta,
          signal: controller.signal,
          deadlineMs: Date.now() + SCADENZA_PERCORSO_AI_MS,
        });
      })(),
      SCADENZA_PERCORSO_AI_MS
    );
    if (esito.ok) {
      return { risultato: esito.valore, dalPercorsoAI: true, msContesto };
    }
    console.warn(
      "[/api/assistente] percorso AI oltre la scadenza, uso la ricerca classica"
    );
  } catch (error) {
    console.error("[/api/assistente] Errore:", error);
  } finally {
    clearTimeout(scadenzaId);
  }

  try {
    return {
      risultato: await rispostaDegradataPino(messaggi),
      dalPercorsoAI: false,
      msContesto: null,
    };
  } catch (erroreRicerca) {
    console.error(
      "[/api/assistente] Anche la ricerca classica è fallita:",
      erroreRicerca
    );
    return {
      risultato: rispostaIndisponibilePino(messaggi),
      dalPercorsoAI: false,
      msContesto: null,
    };
  }
}

/**
 * Un solo punto di scrittura della telemetria, condiviso da JSON e streaming.
 * Prima lo streaming usciva dalla route prima del blocco `after()`: ogni turno
 * della chat reale non lasciava alcuna riga. La scrittura non è mai bloccante
 * per la risposta (la funzione interna cattura ogni errore).
 */
async function registraTelemetriaTurno(input: {
  messaggi: MessaggioAssistente[];
  risultato: RispostaAssistente;
  dalPercorsoAI: boolean;
  origine: string;
  streaming: boolean;
  msContesto: number | null;
}): Promise<void> {
  const { messaggi, risultato, dalPercorsoAI, origine, streaming, msContesto } = input;
  const ultimoUtente = messaggi[messaggi.length - 1];
  const motivo = (risultato as { motivoUscita?: string }).motivoUscita ?? null;
  const linguaTurno = rilevaLinguaConversazionePino(messaggi);
  await registraTurnoPino({
    domanda: ultimoUtente?.role === "user" ? ultimoUtente.content : "",
    intent: (risultato as { intent?: string | null }).intent ?? null,
    esito: !dalPercorsoAI
      ? "degradato"
      : calcolaEsitoTurnoPino({
          motivo,
          negozi: risultato.negozi.length,
          prodotti: risultato.prodotti.length,
        }),
    negozi: risultato.negozi.length,
    prodotti: risultato.prodotti.length,
    ms: risultato.processingMs,
    percorso: risultato.source,
    lingua: linguaTurno,
    motivo,
    origine,
    streaming,
    release: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    msContesto,
  });
}

/**
 * Risposta in streaming NDJSON: il primo chunk parte subito (il client mostra
 * il progresso) e l'evento `risultato` porta lo stesso oggetto del JSON.
 */
function rispostaInStreaming(
  messaggi: MessaggioAssistente[],
  origine: string,
  sessionId: string | null,
  currentPath: string | null,
  lingua: "it" | "en" | null = null,
  linguaRichiesta: LinguaPino = null
): Response {
  const encoder = new TextEncoder();
  const codiceLingua = lingua ?? rilevaLinguaConversazionePino(messaggi);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const invia = (evento: unknown) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(evento)}\n`));
      };

      try {
        invia({ type: "stato", fase: "ricerca" });
        const esito = await rispostaPino(messaggi, currentPath, lingua, linguaRichiesta);
        const risultato = await traduciEsito(esito.risultato, linguaRichiesta);
        // Anche in streaming la lingua della risposta è quella chiesta
        // dall'utente: fr/de/es ricevono il testo tradotto e le etichette del
        // client devono seguire la stessa lingua, non quella interna (it/en).
        invia({ type: "risultato", ...risultato, lingua: linguaRichiesta ?? codiceLingua });
        // Il risultato è già partito: la scrittura può attendere senza
        // aggiungere latenza percepita, e garantisce la riga anche se la
        // funzione viene congelata subito dopo la chiusura dello stream.
        await registraTelemetriaTurno({
          messaggi,
          risultato: esito.risultato,
          dalPercorsoAI: esito.dalPercorsoAI,
          origine,
          streaming: true,
          msContesto: esito.msContesto,
        });
        if (sessionId) {
          await salvaSessionePino({ sessionId, messaggi });
        }
      } catch {
        // Rete di sicurezza: lo stream non si chiude mai senza un esito.
        invia({
          type: "risultato",
          ...rispostaIndisponibilePino(messaggi),
          lingua: linguaRichiesta ?? codiceLingua,
        });
      } finally {
        controller.close();
      }
    },
  });

  return new NextResponse(stream, {
    status: 200,
    headers: {
      "Content-Type": `${TIPO_STREAMING}; charset=utf-8`,
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}

export async function POST(request: Request) {
  const rateCheck = await checkRateLimit(`assistente:${ipRichiedente(request)}`, {
    perMinute: MAX_PER_MINUTO,
    perHour: MAX_PER_ORA,
    reasonLabel: "messaggi",
    useSharedCounter: true,
  });
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error:
          "Troppe richieste in poco tempo. Riprova tra qualche minuto.",
      },
      { status: 429 }
    );
  }

  let body: { messages?: unknown; sessionId?: string; currentPath?: unknown; lingua?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON non valido." }, { status: 400 });
  }

  if (!Array.isArray(body?.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: "Nessun messaggio." }, { status: 400 });
  }

  const messaggi: MessaggioAssistente[] = (body.messages as MessaggioAssistente[])
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 800) }))
    .slice(-12);

  if (messaggi.length === 0) {
    return NextResponse.json({ error: "Nessun messaggio valido." }, { status: 400 });
  }

  // Canale dichiarato dal client (la chat invia `x-pino-origine: ui`).
  const origine =
    request.headers.get("x-pino-origine") === "ui" ? "ui" : "api";

  // Memoria di sessione: si legge solo per un messaggio breve di continuazione
  // («e rosso?»), così le ricerche normali non pagano una query in più.
  const sessionId = sessionIdValidoPino(body.sessionId) ? body.sessionId : null;
  // Pagina corrente inviata dal client: solo percorso relativo, lunghezza limitata.
  const percorsoGrezzo = typeof body.currentPath === "string" ? body.currentPath.trim() : "";
  const currentPath = /^\/[^\s<>]{0,199}$/.test(percorsoGrezzo) ? percorsoGrezzo : null;
  // Lingua attiva del sito: accettata solo se supportata dal motore di Pino.
  // Il motore di Pino ragiona in it/en: per fr/de/es la risposta viene
  // comunque tradotta qui, in `traduciEsito`, prima di uscire dalla route.
  const linguaRichiesta = linguaSupportataPino(body.lingua);
  const lingua: "it" | "en" | null =
    linguaRichiesta === "en" ? "en" : linguaRichiesta ? "it" : null;
  const ultimoUtente = [...messaggi].reverse().find((m) => m.role === "user");
  const sessionePrecedente: SessionePino | null =
    sessionId && ultimoUtente && sembraContinuazionePino(ultimoUtente.content)
      ? await recuperaSessionePino(sessionId)
      : null;
  const messaggiPerPino = sessionePrecedente
    ? messaggi.map((m, indice) =>
        indice === messaggi.length - 1 && m.role === "user"
          ? {
              ...m,
              content: componiDomandaConSessionePino(m.content, sessionePrecedente),
            }
          : m
      )
    : messaggi;

  // Streaming opt-in: i client della chat lo richiedono, gli altri ricevono
  // il JSON storico. In entrambi i casi lo status è 200.
  if (vuoleStreaming(request)) {
    return rispostaInStreaming(messaggiPerPino, origine, sessionId, currentPath, lingua, linguaRichiesta);
  }

  const esito = await rispostaPino(messaggiPerPino, currentPath, lingua, linguaRichiesta);
  const risultato = await traduciEsito(esito.risultato, linguaRichiesta);

  // Telemetria del turno: una riga per risposta, scritta DOPO la risposta
  // (`after`) così non aggiunge latenza e non può farla fallire. È il dataset
  // che mancava per capire quali richieste finiscono a zero e perché.
  after(async () => {
    // `after` attende la promise: senza questo await la funzione può essere
    // congelata prima che la sessione (e a volte la telemetria) sia scritta.
    await Promise.all([
      registraTelemetriaTurno({
        messaggi,
        risultato,
        dalPercorsoAI: esito.dalPercorsoAI,
        origine,
        streaming: false,
        msContesto: esito.msContesto,
      }),
      sessionId
        ? salvaSessionePino({ sessionId, messaggi: messaggiPerPino })
        : Promise.resolve(),
    ]);
  });

  if (esito.dalPercorsoAI) {
    // Shadow Tier 0 (Fase 2): l'osservazione è registrata da `chatConAssistente`
    // solo se il kill switch doppio è attivo; qui viene schedulata DOPO la
    // risposta, senza attese e senza toccare il JSON restituito.
    const osservazione = prendiOsservazioneTier0(risultato);
    if (osservazione) {
      try {
        after(() => {
          try {
            osservazione();
          } catch {
            // B2 — nessun errore dell'osservatore deve emergere dalla route.
          }
        });
      } catch {
        // Fuori da un contesto di richiesta Next `after()` può lanciare:
        // la risposta HTTP resta quella originale.
      }
    }
  }

  // La lingua della risposta è quella chiesta dall'utente (fr/de/es inclusi):
  // le etichette dei risultati (conteggi delle card) devono usare la stessa
  // lingua del testo tradotto.
  return NextResponse.json({
      ...risultato,
      lingua: linguaRichiesta ?? rilevaLinguaConversazionePino(messaggi),
  });
}
