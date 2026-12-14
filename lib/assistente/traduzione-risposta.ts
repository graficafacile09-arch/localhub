import { callGroqText, type CallGroqTextParams } from "@/lib/ai/groq";
import { hashTraduzione, LINGUE_AI, type LinguaAI } from "@/lib/i18n/traduzione-ai";
import { canonicalizzaChipPino, chipItalianaCanonicaPino } from "./routing-policy";

/**
 * Traduzione server-side della risposta di Pino (en/fr/de/es).
 *
 * Il motore ragiona in italiano: qui il testo finale viene tradotto prima di
 * tornare al browser. Gli URL dei link markdown (`](/percorso)`) vengono
 * sostituiti da segnaposto `__URL0__`, `__URL1__`… e ripristinati dopo la
 * traduzione. Se un segnaposto manca, si ripristinano quelli presenti e il
 * testo tradotto viene comunque usato. Un errore vero di Groq fa tornare il
 * testo italiano, sempre loggato.
 *
 * Tutte le traduzioni passano da `enqueueGroqTranslation`: una chiamata Groq
 * alla volta, con una pausa minima tra due chiamate consecutive e retry con
 * backoff su HTTP 429. Così richieste ravvicinate non superano il rate limit.
 */

export const LINGUE_PINO_TRADOTTE: readonly string[] = LINGUE_AI;

const NOMI_LINGUA: Record<LinguaAI, string> = {
  en: "English",
  fr: "French",
  de: "German",
  es: "Spanish",
  pl: "Polish",
  cs: "Czech",
  ro: "Romanian",
  vi: "Vietnamese",
  ko: "Korean",
  pt: "Portuguese (Brazil)",
  zh: "Simplified Chinese",
  th: "Thai",
};

/**
 * Modello di traduzione. Il 120b traduce in modo affidabile anche i testi
 * lunghi e strutturati (ricette con ingredienti, preparazione, nota sommelier):
 * il 20b su questi testi restituiva a volte l'italiano invariato (soprattutto
 * per fr/de/es), quindi la ricetta arrivava al browser non tradotta.
 */
const MODELLO_TRADUZIONE = "openai/gpt-oss-120b";
const TIMEOUT_TRADUZIONE_MS = 8_000;
/** Tentativi massimi quando il modello ricopia il testo italiano. */
const TENTATIVI_TRADUZIONE = 2;

/** Pausa minima tra due chiamate Groq consecutive della coda. */
const PAUSA_MIN_MS = 350;
/** Attese di backoff dopo un HTTP 429 (in ordine), poi si rinuncia. */
const BACKOFF_429_MS = [1_000, 2_500];

const cache = new Map<string, string>();

/**
 * Cache delle domande utente già ricondotte all'italiano. Chiave: lingua +
 * testo normalizzato. Limite esplicito: in un processo serverless la mappa vive
 * quanto l'istanza, ma non deve crescere senza controllo sulle domande libere.
 */
const cacheDomande = new Map<string, string>();
const MAX_CACHE_DOMANDE = 500;

/** Coda seriale: ogni chiamata parte solo dopo la precedente. */
let codaInCorso: Promise<unknown> = Promise.resolve();
let ultimaChiamataMs = 0;

function attendi(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function èRateLimit(errore: unknown): boolean {
  const messaggio = errore instanceof Error ? errore.message : String(errore);
  return messaggio.includes("HTTP 429");
}

/**
 * Accoda una chiamata Groq di traduzione. Le chiamate partono una alla volta,
 * con almeno PAUSA_MIN_MS tra una e l'altra. Su HTTP 429 riprova con backoff.
 */
export function enqueueGroqTranslation(params: CallGroqTextParams): Promise<string> {
  const esecuzione = codaInCorso.then(async () => {
    const attesa = ultimaChiamataMs + PAUSA_MIN_MS - Date.now();
    if (attesa > 0) await attendi(attesa);
    for (let tentativo = 0; ; tentativo++) {
      ultimaChiamataMs = Date.now();
      try {
        return await callGroqText(params);
      } catch (errore) {
        if (!èRateLimit(errore) || tentativo >= BACKOFF_429_MS.length) throw errore;
        await attendi(BACKOFF_429_MS[tentativo]);
      }
    }
  });
  // La coda prosegue anche se una chiamata fallisce.
  codaInCorso = esecuzione.catch(() => undefined);
  return esecuzione;
}

/**
 * Vero quando il modello ha ricopiato l'originale invece di tradurlo: la
 * traduzione di un testo italiano non può coincidere parola per parola con la
 * fonte (spazi e ritorni a capo normalizzati).
 */
function ecoDelTesto(tradotto: string, originale: string): boolean {
  const normalizza = (valore: string) => valore.replace(/\s+/g, " ").trim();
  return normalizza(tradotto) === normalizza(originale);
}

const REGEX_LINK = /\[([^\]\n]*)\]\(([^)\s]*)\)/g;

/** Sostituisce solo gli URL dei link con segnaposto numerici semplici. */
function proteggiUrl(testo: string): { testo: string; url: string[] } {
  const url: string[] = [];
  const protetto = testo.replace(REGEX_LINK, (_match, etichetta: string, percorso: string) => {
    url.push(percorso);
    return `[${etichetta}](__URL${url.length - 1}__)`;
  });
  return { testo: protetto, url };
}

/** Ripristina gli URL presenti; i segnaposto sconosciuti restano così come sono. */
function ripristinaUrl(testo: string, url: string[]): { testo: string; mancanti: number[] } {
  const ripristinato = testo.replace(/\(__URL(\d+)__\)/g, (segnaposto, indice: string) => {
    const percorso = url[Number(indice)];
    return percorso === undefined ? segnaposto : `(${percorso})`;
  });
  const mancanti: number[] = [];
  for (let i = 0; i < url.length; i++) {
    if (!ripristinato.includes(`(${url[i]})`)) mancanti.push(i);
  }
  return { testo: ripristinato, mancanti };
}

/**
 * Riporta in italiano una domanda libera scritta in en/fr/de/es, PRIMA di ogni
 * decisione di routing: dominio, intento, catalogo, ricetta, stagionalità e
 * RadiciScan lavorano come per un utente italiano, mentre la lingua richiesta
 * resta quella del sito per la traduzione finale della risposta
 * (`traduciEsito` nella route).
 *
 * - `it` (o lingua non supportata): la domanda torna invariata, costo zero.
 * - chip blu tradotta: si usa la formulazione italiana canonica, senza Groq.
 * - chip blu già italiana: torna invariata, senza Groq.
 * - qualsiasi altra domanda: traduzione Groq in italiano naturale, in cache.
 *
 * Non lancia mai: se Groq non risponde (o restituisce l'originale) si prosegue
 * con il testo dell'utente, come prima di questa normalizzazione.
 */
export async function traduciDomandaUtenteInItaliano(
  domanda: string,
  lingua: string | null | undefined,
): Promise<string> {
  const testo = String(domanda ?? "").trim();
  if (!testo) return domanda;

  // Le quattro chip blu hanno già una formulazione italiana canonica: nessuna
  // chiamata al modello, esattamente come prima di questa normalizzazione.
  // Vale anche con lingua `it`: una chip inglese digitata sul sito italiano
  // resta la stessa domanda, come prima.
  const chip = canonicalizzaChipPino(testo);
  if (chip !== testo) return chip;
  const chipItaliana = chipItalianaCanonicaPino(testo);
  if (chipItaliana) return chipItaliana;

  // Lingua italiana (o non supportata): nessuna traduzione, costo zero.
  if (!LINGUE_PINO_TRADOTTE.includes(lingua as LinguaAI)) {
    return testo;
  }

  const codice: LinguaAI = lingua as LinguaAI;
  const chiave = `${codice}:${testo.toLowerCase().replace(/\s+/g, " ")}`;
  const gia = cacheDomande.get(chiave);
  if (gia !== undefined) return gia;

  if (!process.env.GROQ_API_KEY?.trim()) {
    console.error("[traduciDomandaUtenteInItaliano] GROQ_API_KEY assente: domanda non normalizzata.");
    return testo;
  }

  const t0 = Date.now();
  try {
    const risposta = await enqueueGroqTranslation({
      systemPrompt:
        `Translate the user's question from ${NOMI_LINGUA[codice]} into natural Italian. ` +
        "It is a question for an assistant about Calabria (tourism, food, products, shops, events). " +
        "Keep unchanged the proper names of places, products and brands " +
        "(e.g. Castrovillari, Tropea, Sila, Pollino, 'nduja, pecorino, RadiciScan, DOP, IGP). " +
        "Do not answer the question and do not add explanations: rewrite only the question in Italian. " +
        "Reply only with the Italian question, without quotes or code blocks.",
      userPrompt: testo,
      temperature: 0,
      maxTokens: 300,
      timeoutMs: 4_000,
      model: MODELLO_TRADUZIONE,
      reasoningEffort: "low",
    });
    const italianizzata = risposta
      .trim()
      .replace(/^```[a-z]*\n?|\n?```$/g, "")
      .replace(/^["“«']+|["”»']+$/g, "")
      .trim();
    if (!italianizzata || ecoDelTesto(italianizzata, testo)) {
      console.error(
        `[traduciDomandaUtenteInItaliano] ${codice}: domanda non tradotta, uso l'originale.`,
      );
      return testo;
    }
    if (cacheDomande.size >= MAX_CACHE_DOMANDE) cacheDomande.clear();
    cacheDomande.set(chiave, italianizzata);
    console.info(`[traduciDomandaUtenteInItaliano] ${codice} in ${Date.now() - t0} ms`);
    return italianizzata;
  } catch (errore) {
    console.error(
      `[traduciDomandaUtenteInItaliano] ${codice} non riuscita dopo ${Date.now() - t0} ms:`,
      errore,
    );
    return testo;
  }
}

/**
 * Traduce il testo della risposta nella lingua richiesta. Non lancia mai.
 * Con `lingua` diversa da en/fr/de/es restituisce il testo invariato.
 */
export async function traduciRispostaPino(
  testo: string,
  lingua: string | null | undefined,
): Promise<string> {
  if (!LINGUE_PINO_TRADOTTE.includes(lingua as LinguaAI)) {
    return testo;
  }
  const codice: LinguaAI = lingua as LinguaAI;
  const chiave = hashTraduzione(codice, testo);
  const gia = cache.get(chiave);
  if (gia !== undefined) return gia;

  if (!process.env.GROQ_API_KEY?.trim()) {
    console.error("[traduciRispostaPino] GROQ_API_KEY assente: risposta non tradotta.");
    return testo;
  }

  const { testo: protetto, url } = proteggiUrl(testo);
  const t0 = Date.now();
  const systemPrompt =
    `Translate the Italian assistant reply into ${NOMI_LINGUA[codice]}. ` +
    "Keep unchanged: URLs and placeholders like __URL0__, numbers, prices, " +
    "markdown symbols (**, -, line breaks). " +
    "Keep DOP/IGP names, product names and place names in Italian " +
    "(e.g. 'nduja di Spilinga', 'Pecorino del Pollino', 'Fileja', 'Tropea'). " +
    "Translate EVERY sentence fully: the output must contain no Italian words except " +
    "DOP/IGP and place names. Translate the link labels inside square brackets too " +
    "(e.g. 'stagionalità' -> 'seasonality'/'Saisonalität'/'estacionalidad'). " +
    "Reply only with the translated text, without quotes, code blocks or comments.";
  // Secondo tentativo esplicito: serve quando il modello ricopia l'italiano
  // (era il caso delle ricette con il modello piccolo).
  const systemPromptRinforzato =
    `The text below is written in Italian: rewrite it entirely in ${NOMI_LINGUA[codice]}. ` +
    "Do not copy the Italian sentences and do not leave any Italian word: " +
    "translate titles, bullet lists, ingredients, preparation steps and closing notes. " +
    "Keep unchanged: URLs and __URL0__ placeholders, numbers, prices and markdown symbols. " +
    "Keep DOP/IGP names, product names and place names in Italian. " +
    "Reply only with the translated text.";
  try {
    let tradotto = "";
    for (let tentativo = 1; tentativo <= TENTATIVI_TRADUZIONE; tentativo++) {
      const risposta = await enqueueGroqTranslation({
        systemPrompt: tentativo === 1 ? systemPrompt : systemPromptRinforzato,
        userPrompt: protetto,
        temperature: 0,
        maxTokens: 2000,
        timeoutMs: TIMEOUT_TRADUZIONE_MS,
        model: MODELLO_TRADUZIONE,
        reasoningEffort: "low",
      });
      tradotto = risposta.trim().replace(/^```[a-z]*\n?|\n?```$/g, "").trim();
      if (!tradotto) {
        console.error(`[traduciRispostaPino] risposta vuota da Groq (${codice}), testo originale.`);
        return testo;
      }
      if (!ecoDelTesto(tradotto, protetto)) break;
      console.error(
        `[traduciRispostaPino] ${codice}: testo non tradotto (identico all'italiano), tentativo ${tentativo}/${TENTATIVI_TRADUZIONE}.`,
      );
      if (tentativo === TENTATIVI_TRADUZIONE) {
        console.error(`[traduciRispostaPino] ${codice}: ripiego sul testo italiano.`);
        return testo;
      }
    }
    const { testo: finale, mancanti } = ripristinaUrl(tradotto, url);
    if (mancanti.length > 0) {
      console.warn(
        `[traduciRispostaPino] ${mancanti.length}/${url.length} URL non ripristinati (${codice}), testo comunque tradotto.`,
      );
    }
    console.info(`[traduciRispostaPino] ${codice} in ${Date.now() - t0} ms`);
    cache.set(chiave, finale);
    return finale;
  } catch (errore) {
    console.error(
      `[traduciRispostaPino] traduzione ${codice} non riuscita dopo ${Date.now() - t0} ms:`,
      errore,
    );
    return testo;
  }
}
