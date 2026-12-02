"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import AssistantMessage, { type ChatMessage } from "./AssistantMessage";
import AssistantInput from "./AssistantInput";
import TypingIndicator from "./TypingIndicator";
import PinoSprite, { type PinoMood } from "./PinoSprite";
import {
  isPinoAreaRiservata,
  isPinoSezioneNascosta,
  isPinoTransactionalRoute,
} from "./pino-route";
import {
  chiediAPino,
  contaRisultatiPino,
  moodDaRispostaPino,
  sessionIdPino,
  nuovaSessionePino,
} from "./pino-fetch";
import { useLingua } from "@/components/i18n/LanguageProvider";
import { traduci } from "@/lib/i18n/dictionary";

// Chip blu di Pino: la formulazione italiana è la chiave del dizionario e il
// testo canonico che il server riconosce (le versioni en/fr/de/es vengono
// ricondotte a queste quattro domande in `canonicalizzaChipPino`).
const SUGGESTIONS = [
  "Qual è una ricetta tipica calabrese?",
  "Cosa c'è di stagione in Calabria questo mese?",
  "Trova prodotti DOP o IGP e le loro filiere",
  "Consigliami un itinerario tra borghi e sapori del Pollino",
];

let _idCounter = 0;
function nextId(): string {
  return `msg-${Date.now()}-${++_idCounter}`;
}

export default function AssistantPanel() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isAdminLogin = pathname === "/login" && searchParams.get("area") === "admin";
  const isAdminArea = isAdminLogin || pathname === "/amministratore" || pathname.startsWith("/amministratore/");
  const { lingua } = useLingua();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const isLoadingRef = useRef(false);
  // `sendMessage` è un useCallback con deps vuote: senza questa ref la lingua
  // resterebbe quella del primo render ("it") anche dopo il passaggio a
  // fr/de/es, e il server riceverebbe sempre `lingua: "it"`.
  const linguaRef = useRef(lingua);
  linguaRef.current = lingua;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const lastAssistantRef = useRef<HTMLDivElement>(null);
  const assistantCountRef = useRef(0);

  // Cronologia recente + sessionId (contratto di /api/assistente: il backend
  // è stateless, la storia recente è il veicolo del contesto).
  const messagesRef = useRef<ChatMessage[]>([]);
  // Generato al primo invio: Date.now/Math.random non vanno usati nel render.
  const sessionIdRef = useRef<string>("");
  // Query iniziale passata dalla barra di ricerca (pulsante ✨): viene inviata
  // automaticamente all'apertura, così l'utente non deve riscriverla.
  const pendingInitialRef = useRef<string | null>(null);
  // Incrementata a ogni reset: la risposta di un invio precedente non entra nella chat nuova.
  const generazioneRef = useRef(0);
  // Serve a handleOpen: se il pannello è già aperto, l'effetto su `isOpen` non
  // riparte e la domanda precompilata andrebbe persa.
  const isOpenRef = useRef(false);
  // `sendMessage` è dichiarato più sotto: l'effetto di `assistant:open` lo
  // raggiunge tramite ref, senza dipendere da una variabile ancora in TDZ.
  const sendMessageRef = useRef<(query: string) => void>(() => {});

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  // Chiusura del pannello: la conversazione riparte da zero (schermata iniziale,
  // sessione nuova, nessun errore o caricamento residuo).
  const resetConversazione = useCallback(() => {
    generazioneRef.current += 1;
    messagesRef.current = [];
    pendingInitialRef.current = null;
    nuovaSessionePino(sessionIdRef);
    isLoadingRef.current = false;
    assistantCountRef.current = 0;
    setMessages([]);
    setInputValue("");
    setIsLoading(false);
  }, []);

  const chiudiPannello = useCallback(() => {
    resetConversazione();
    setIsOpen(false);
  }, [resetConversazione]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const eraAperto = isOpenRef.current;
      setIsOpen(true);
      const query = (e as CustomEvent<{ initialQuery?: string }>).detail?.initialQuery?.trim();
      if (query) {
        // Una domanda nuova (es. dal float di un prodotto) parte da una chat pulita:
        // nessun messaggio del prodotto precedente resta nella history inviata.
        resetConversazione();
        if (eraAperto) {
          // Pannello già aperto su un altro prodotto: l'effetto su `isOpen` non
          // riparte, la domanda va inviata subito sulla chat appena azzerata.
          sendMessageRef.current(query);
        } else {
          pendingInitialRef.current = query;
        }
      } else if (!eraAperto) {
        // Riapertura del pannello: è una sessione nuova (sessionId rigenerato,
        // messaggi e input azzerati), così una chat chiusa non inquina mai la
        // prima domanda della riapertura.
        resetConversazione();
      }
    };
    window.addEventListener("assistant:open", handleOpen);
    return () => window.removeEventListener("assistant:open", handleOpen);
  }, [resetConversazione]);

  // Chiusura da eventi globali: i link dei risultati (card negozio/prodotto)
  // dispatchano "assistant:close" prima di navigare, così il pannello non
  // resta aperto sopra la pagina di destinazione.
  useEffect(() => {
    const handleClose = () => chiudiPannello();
    window.addEventListener("assistant:close", handleClose);
    return () => window.removeEventListener("assistant:close", handleClose);
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (isLoading) {
      container.scrollTop = container.scrollHeight;
      return;
    }

    const assistantMessages = messages.filter((m) => m.role === "assistant");
    const newCount = assistantMessages.length;

    if (newCount > assistantCountRef.current) {
      assistantCountRef.current = newCount;
      setTimeout(() => {
        const el = lastAssistantRef.current;
        if (!el || !container) return;
        const containerTop = container.getBoundingClientRect().top;
        const elTop = el.getBoundingClientRect().top;
        const offset = elTop - containerTop + container.scrollTop - 8;
        container.scrollTo({ top: offset, behavior: "smooth" });
      }, 80);
    } else if (messages.length > 0) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, isLoading]);

  const sendMessage = useCallback(async (query: string) => {
    const termine = query.trim();
    if (!termine || isLoadingRef.current) return;
    const generazione = generazioneRef.current;

    const userMsg: ChatMessage = {
      id: nextId(),
      role: "user",
      content: termine,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    isLoadingRef.current = true;
    setIsLoading(true);

    // L'Assistente usa l'endpoint dedicato /api/assistente (Gemini): la
    // ricerca normale resta 100% database, l'AI parte SOLO da qui (pulsante
    // esplicito). Si invia la cronologia recente per mantenere il contesto.
    const storico = [
      ...messagesRef.current.slice(-7).map((m) => ({ role: m.role, content: m.content })),
      { role: "user" as const, content: termine },
    ];

    try {
      const sessionId = sessionIdPino(sessionIdRef);

      // Streaming NDJSON (con fallback JSON) tramite un unico client: così la
      // chat mostra il progresso e non resta muta durante la ricerca.
      const data = await chiediAPino({
        messaggi: storico,
        sessionId,
        currentPath: pathname,
        lingua: linguaRef.current,
      });

      let content = data.risposta?.trim() ?? "";

      // Risultati su tutti gli elenchi del payload (negozi, prodotti, offerte,
      // eventi, notizie, contenuti, ...) più il conteggio dichiarato dal server:
      // un solo array vuoto non basta per dire «non ho trovato niente».
      const trovati = contaRisultatiPino(data);

      if (!content && data.negozi.length > 0) {
        content = `Ho trovato **${data.negozi.length} ${data.negozi.length === 1 ? "negozio" : "negozi"}** pertinenti alla tua ricerca.`;
      }

      if (!content && trovati === 0) {
        content =
          "Non ho trovato risultati corrispondenti alla tua ricerca. Prova con termini diversi.";
      }

      if (generazione !== generazioneRef.current) return;
      const assistantMsg: ChatMessage = {
        id: nextId(),
        role: "assistant",
        content,
        negozi: data.negozi.length > 0 ? data.negozi : undefined,
        prodotti: data.prodotti.length > 0 ? data.prodotti : undefined,
        processingMs: data.processingMs,
        source: (data.source as ChatMessage["source"]) ?? "assistente",
        lingua: data.lingua,
        // Allegro con almeno un risultato, triste solo per una ricerca a vuoto.
        mood: moodDaRispostaPino(data, termine),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Si è verificato un errore.";

      if (generazione !== generazioneRef.current) return;
      const errorMsg: ChatMessage = {
        id: nextId(),
        role: "assistant",
        content: `**Si è verificato un errore**\n\n${message}\n\nRiprova tra qualche secondo.`,
        mood: "sad",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      if (generazione === generazioneRef.current) isLoadingRef.current = false;
      if (generazione === generazioneRef.current) setIsLoading(false);
    }
  }, []);

  // La ref segue sempre l'ultima versione di sendMessage (stessa closure del render).
  sendMessageRef.current = sendMessage;

  // Al primo render con il pannello aperto e una query in attesa, inviala.
  useEffect(() => {
    if (!isOpen) return;
    const q = pendingInitialRef.current;
    if (q) {
      pendingInitialRef.current = null;
      sendMessage(q);
    }
  }, [isOpen, sendMessage]);

  const handleSend = useCallback(() => {
    sendMessage(inputValue);
  }, [inputValue, sendMessage]);

  const handleSuggestion = useCallback(
    (suggestion: string) => {
      sendMessage(suggestion);
    },
    [sendMessage]
  );

  if (!isOpen) return null;

  // TASK 2 — nei flussi transazionali (carrello, checkout, pagamento, conferma
  // ordine) anche la chat resta nascosta. Lo stato non viene toccato: conversazione,
  // sessionId e cronologia sopravvivono e sono ancora lì al ritorno sulla homepage.
  // Pino non si apre nelle aree personali; sulle pagine pubbliche resta
  // disponibile anche per gli utenti loggati.
  // Il pulsante flottante è nascosto su queste rotte da PinoHomepageHelper; il
  // pannello resta disponibile quando l'utente lo apre esplicitamente (es. dal
  // link "Chiedi a Pino" della scheda prodotto). Restano esclusi admin e aree personali.
  if (isAdminArea || isPinoAreaRiservata(pathname))
    return null;

  return (
    <>
      {/* Backdrop */}
      <div
        data-pino-panel-backdrop="true"
        className="fixed inset-0 z-[70] bg-black/20 backdrop-blur-sm sm:bg-black/10"
        onClick={chiudiPannello}
        aria-hidden
      />

      {/* Panel */}
      <div data-pino-panel="true" className="fixed bottom-0 right-0 z-[80] flex h-[85dvh] w-full flex-col rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:bottom-4 sm:right-4 sm:h-[70dvh] sm:w-[400px] sm:rounded-2xl sm:border">
        {/* Header */}
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-slate-100 px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 text-white">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
              </svg>
            </div>
            <span className="text-sm font-bold text-slate-900">{traduci("Pino assistente virtuale di Radici Calabria", lingua) ?? "Pino assistente virtuale di Radici Calabria"}</span>
          </div>
          <button
            type="button"
            onClick={chiudiPannello}
            className="flex h-7 shrink-0 items-center gap-1 rounded-md bg-yellow-400 px-2 text-blue-800 shadow-sm transition hover:bg-yellow-300 active:scale-95"
            aria-label="Chiudi assistente"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span className="text-[11px] font-bold leading-none">Chiudi</span>
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollContainerRef} className="flex-1 min-h-0 overflow-y-auto">
          {messages.length === 0 && !isLoading ? (
            <div className="flex h-full flex-col"><div className="m-auto flex flex-col items-center gap-2 px-4 py-2">
              <PinoSprite mood="neutral" className="h-[196px] w-[132px]" />
              <div className="text-center">
                <h2 className="text-sm font-bold text-slate-900">
                  In cosa posso esserti utile?
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Sono Pino, l'assistente di Radici Calabria. Posso aiutarti a orientarti tra le filiere, il territorio e le funzioni del sito.
                </p>
              </div>
              <div className="flex w-full max-w-[260px] flex-col gap-1">
                {SUGGESTIONS.map((s) => {
                  // La chip si mostra e si invia nella lingua attiva: il server
                  // riporta poi la frase tradotta alla formulazione italiana
                  // canonica, così il percorso deterministico è lo stesso.
                  const etichetta = traduci(s, lingua) ?? s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleSuggestion(etichetta)}
                      className="w-full rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-center text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100"
                    >
                      {etichetta}
                    </button>
                  );
                })}
              </div>
            </div></div>
          ) : (
            <div className="flex flex-col gap-3 px-3 pt-3 pb-3">
              {messages.map((message, index) => {
                const isLastAssistant =
                  message.role === "assistant" &&
                  !messages.slice(index + 1).some((m) => m.role === "assistant");

                // Stato deciso al momento della risposta dal risultato reale;
                // saluti, apertura e attesa restano neutri.
                const pinoMood: PinoMood =
                    message.role !== "assistant" ? "neutral" : (message.mood ?? "neutral");

                return (
                  <div
                    key={message.id}
                    ref={isLastAssistant ? lastAssistantRef : undefined}
                  >
                    {message.role === "assistant" && isLastAssistant && (
                      <div className="mb-1 flex items-end gap-2 pl-1">
                        <PinoSprite mood={pinoMood} className="h-[90px] w-[61px]" />
                        <span className="sr-only">Pino è {pinoMood === "happy" ? "felice perché ha trovato risultati" : pinoMood === "sad" ? "triste perché non ha trovato risultati" : "neutro"}.</span>
                      </div>
                    )}
                    <AssistantMessage message={message} />
                  </div>
                );
              })}
              {isLoading && <TypingIndicator />}
            </div>
          )}
        </div>

        {/* Input */}
        <div className="shrink-0 border-t border-slate-100 bg-white px-3 pt-2 pb-2">
          <AssistantInput
            value={inputValue}
            onChange={setInputValue}
            onSend={handleSend}
            isLoading={isLoading}
            placeholder={traduci("Chiedi qualcosa...", lingua) ?? "Chiedi qualcosa..."}
          />
          <p className="mt-1 text-center text-[10px] leading-3 text-slate-500">
            Pino è un sistema di IA generativa: le risposte non sostituiscono consulenza professionale e non provengono da un operatore umano.{" "}
            <a href="/privacy" className="font-semibold text-blue-700 underline">
              Privacy
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
