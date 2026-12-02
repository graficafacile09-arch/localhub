import { preparaImmagineVisione } from "./dettaglio";
import { estraiEtichetta } from "./etichetta";
import { erroreInput, erroreSchema } from "./errori";
import type { FonteUfficiale } from "./fonti";
import { componiEsito } from "./livelli";
import { normalizzaOggettoRisultatoRadiciScan } from "./normalizza-testo-ocr";
import { leggiEtichettaOcr, type MotoreOcr } from "./ocr";
import type { EventoProgressivo } from "./progressivo";
import { buildPromptRadiciScan, VERSIONE_PROMPT } from "./prompt";
import { verificaProduttore } from "./produttore";
import { ricercaNonDisponibile, ricercaNonEseguita } from "./ricerca";
import { analizzaOutputModello } from "./schema";
import {
  MIME_AMMESSI,
  type Discrepanza,
  type EsitoAnalisi,
  type IngressoAnalisi,
  type MetaAnalisi,
  type MimeAmmesso,
  type EsitoRicercaDocumentale,
  type ProviderRadiciScan,
  type ProviderRicercaDocumentale,
  type SchedaProdottoBarcode,
  type TempiAnalisi,
} from "./tipi";
import type { ProviderRicercaWeb } from "./web";
import { sintetizzaFontiWeb } from "./web";
import { confermaRegistroLocale, verificaDenominazione } from "./verifica";
import { cercaDicituraCertificazione } from "./registro-calabria";

/**
 * RadiciScan — pipeline multi-metodo.
 *
 * Percorso rapido (quello usato dalla route):
 *   1. preprocessing 1024 px / JPEG 80, come Aggiungi prodotti;
 *   2. modello visivo (Gemma 4 Cloudflare) su una sola immagine;
 *   3. verifica documentale ufficiale eAmbrosia;
 *   4. composizione dell'esito con i tempi reali di ogni fase.
 *
 * Fasi indipendenti restano eseguite in parallelo quando esistono:
 * OCR (facoltativo) e modello visivo partono insieme.
 *
 * Nessuna fase può alzare il livello oltre quello della verifica documentale.
 * Una divergenza OCR/modello di gravità media abbassa un eventuale
 * `verificato`, perché il dato in etichetta non è confermato dalla lettura.
 *
 * Il modello non vede il registro e non può citare fonti. Nessuna immagine
 * viene scritta, salvata o conservata.
 */

const RE_IMPRONTA = /^[0-9a-f]{16}$/;

function validaIngresso(ingresso: IngressoAnalisi): {
  base64: string;
  mime: MimeAmmesso;
  impronta: string | null;
} {
  const base64 = ingresso.immagineBase64?.trim() ?? "";
  if (!base64) throw erroreInput("Immagine assente.");
  if (base64.startsWith("data:")) {
    throw erroreInput("Immagine non valida: attesa la sola codifica base64.");
  }

  const mime = ingresso.mimeType?.trim().toLowerCase() ?? "";
  if (!(MIME_AMMESSI as readonly string[]).includes(mime)) {
    throw erroreInput("Formato immagine non supportato.");
  }

  const impronta = ingresso.improntaImmagine?.trim().toLowerCase();
  if (impronta && !RE_IMPRONTA.test(impronta)) {
    throw erroreInput("Impronta immagine non valida.");
  }

  return { base64, mime: mime as MimeAmmesso, impronta: impronta || null };
}

export interface DipendenzeAnalisi {
  provider: ProviderRadiciScan;
  /** Provider documentale: se assente la ricerca è dichiarata non eseguita. */
  ricerca?: ProviderRicercaDocumentale;
  /** Ricerca web generalista e sulle fonti istituzionali. */
  web?: ProviderRicercaWeb;
  /** Motore OCR: iniettabile nei test, nessun download nei test. */
  ocr?: MotoreOcr;
  /** Interrogazione della banca dati prodotti per codice a barre. */
  cercaBarcode?: (codice: string) => Promise<SchedaProdottoBarcode>;
  registro: readonly FonteUfficiale[];
  adesso?: Date;
  /** Interruzione richiesta dalla route (timeout complessivo). */
  signal?: AbortSignal;
  /**
   * Eventi progressivi: chiamata a ogni risultato realmente disponibile.
   * Non altera la pipeline né l'esito; se assente il comportamento è identico.
   */
  onEvento?: (evento: EventoProgressivo) => void;
}

export interface RisultatoAnalisi {
  esito: EsitoAnalisi;
  meta: MetaAnalisi;
  avvisiSchema: string[];
  improntaImmagine: string | null;
}

/**
 * Decide se la ricerca eAmbrosia può essere saltata.
 *
 * Un riscontro locale PAT/Slow Food/De.Co. non deve sopprimere una verifica
 * DOP/IGP/STG proposta dal riconoscimento: sono registri distinti e possono
 * coesistere sullo stesso prodotto. Il controllo è sincrono e non aggiunge
 * alcuna attesa allo scan.
 */
export function deveCercareEAmbrosia(
  riconoscimento: RiconoscimentoAi,
  registroLocale: ReturnType<typeof confermaRegistroLocale>
): boolean {
  if (!registroLocale || registroLocale.registro === "eAmbrosia") return true;
  return (
    riconoscimento.schemaProposto === "DOP" ||
    riconoscimento.schemaProposto === "IGP" ||
    riconoscimento.schemaProposto === "STG"
  );
}

/** Oltre questo tetto l'OCR non viene atteso: la risposta prosegue senza. */
const LIMITE_ATTESA_OCR_MS = 1_800;

/** Esegue una singola analisi. Non persiste nulla e non conserva immagini. */
export async function analizzaProdotto(
  ingresso: IngressoAnalisi,
  dipendenze: DipendenzeAnalisi
): Promise<RisultatoAnalisi> {
  const { base64, mime, impronta } = validaIngresso(ingresso);
  const { provider, registro, signal } = dipendenze;
  const inizio = Date.now();

  // OCR e modello visivo partono insieme: due metodi indipendenti.
  const ocrAvvio = Date.now();
  const ocrPromise = dipendenze.ocr
    ? leggiEtichettaOcr(Buffer.from(base64, "base64"), {
        motore: dipendenze.ocr,
        signal,
      }).catch(() => null)
    : Promise.resolve(null);

  // Tesseract non deve mai rallentare la risposta: se non ha finito entro il
  // limite si procede senza il suo testo. Il motore continua in background con
  // il proprio timeout interno, quindi nessun errore arriva in console.
  let timerLimiteOcr: ReturnType<typeof setTimeout> | undefined;
  const ocrConLimite = Promise.race([
    ocrPromise,
    new Promise<null>((resolve) => {
      timerLimiteOcr = setTimeout(() => resolve(null), LIMITE_ATTESA_OCR_MS);
    }),
  ]).finally(() => {
    if (timerLimiteOcr) clearTimeout(timerLimiteOcr);
  });

  // Stesso identico preprocessing del flusso Aggiungi prodotti:
  // una sola immagine orientata, ridotta a 1024 px e JPEG 80.
  const prepAvvio = Date.now();
  const immagineVisione = await preparaImmagineVisione(base64, mime);
  const preprocessamentoMs = Date.now() - prepAvvio;

  const aiAvvio = Date.now();
  const rispostaAi = await provider.genera({
    prompt: buildPromptRadiciScan(),
    immagineBase64: immagineVisione.base64,
    mimeType: immagineVisione.mime,
    signal,
  });
  const testo = rispostaAi.testo;
  const modelloUsato = rispostaAi.modello ?? provider.modello;
  const identificazioneMs = Date.now() - aiAvvio;

  const schema = analizzaOutputModello(testo);
  if (!schema.ok) {
    throw erroreSchema(`Output del modello non conforme: ${schema.motivo}`);
  }

  const riconoscimento = schema.valore.riconoscimento;
  // Corsia veloce: la conferma nel registro calabrese non usa la rete e viene
  // calcolata subito. Il primo evento NDJSON porta così già logo, nome e sigla,
  // mentre eventuali controlli secondari sono ancora in corso.
  const registroCalabriaIniziale = confermaRegistroLocale(riconoscimento, null);
  // Primo dato reale: l'ipotesi del modello. È preliminare per definizione,
  // perché la verifica documentale non è ancora avvenuta. Ogni evento
  // progressivo esce già normalizzato: il client mostra le stesse parole
  // ricongiunte dell'esito finale, senza varianti OCR spezzate.
  dipendenze.onEvento?.(
    normalizzaOggettoRisultatoRadiciScan({
      evento: "riconoscimento",
      preliminare: true,
      riconoscimento,
      registroCalabria: registroCalabriaIniziale,
      provider: provider.nome,
      modello: modelloUsato,
      durataMs: identificazioneMs,
    })
  );
  const codiceBarre =
    ingresso.codiceBarre?.trim() ||
    (riconoscimento.codiceBarre ?? "").trim() ||
    null;

  // L'OCR è già partito in parallelo al modello visivo. Recuperiamo ora
  // i campi leggibili prima della ricerca web, così marchio e produttore
  // sulla confezione diventano termini reali delle query Internet.
  // L'attesa è già limitata dal tetto fissato su ocrConLimite: se Tesseract
  // è lento la ricerca web parte comunque, senza accumulare un secondo timer.
  const ocrPerRicerca = await ocrConLimite;
  const etichettaPerRicerca = estraiEtichetta(ocrPerRicerca, riconoscimento).etichetta;
  const nomeOcr = etichettaPerRicerca.nomeCommerciale.valore;
  const nomeOcrDistinto =
    nomeOcr &&
    nomeOcr.toLocaleLowerCase("it").replace(/[^a-z0-9]/g, "") !==
      riconoscimento.prodotto.toLocaleLowerCase("it").replace(/[^a-z0-9]/g, "")
      ? nomeOcr
      : null;
  const produttoreDaEtichetta =
    etichettaPerRicerca.produttore.valore ?? nomeOcrDistinto ?? riconoscimento.produttore;
  const riconoscimentoRicerca: typeof riconoscimento = produttoreDaEtichetta
    ? { ...riconoscimento, produttore: produttoreDaEtichetta }
    : riconoscimento;

  // La ricerca documentale e quella web partono insieme. La ricerca web
  // usa anche il nome/marchio letto dall'OCR, non soltanto l'ipotesi visiva.
  //
  // Corsia ultraveloce: un match nel registro calabrese chiude subito la
  // pratica. PAT, Presìdi Slow Food, BIO e vini DOC/DOCG/IGT non sono su
  // eAmbrosia: la ricerca documentale è dichiarata non necessaria. Le
  // denominazioni eAmbrosia restano da confermare, sempre in parallelo.
  const documentiAvvio = Date.now();
  const ricercaNecessaria = deveCercareEAmbrosia(
    riconoscimento,
    registroCalabriaIniziale
  );
  const ricercaPromise: Promise<EsitoRicercaDocumentale> =
    !ricercaNecessaria
      ? Promise.resolve(
          ricercaNonEseguita(
            `Denominazione «${registroCalabriaIniziale?.nome}» già confermata nel registro locale (${registroCalabriaIniziale?.registro}): la ricerca eAmbrosia non è necessaria.`
          )
        )
      : dipendenze.ricerca
        ? dipendenze.ricerca.cerca({ riconoscimento, signal }).catch(() => ricercaNonDisponibile())
        : Promise.resolve(ricercaNonEseguita());

  // Con una denominazione già confermata localmente la ricerca web non
  // aggiunge nulla alla verifica: si salta e si risparmiano secondi di rete.
  const webPromise = dipendenze.web && !registroCalabriaIniziale
    ? dipendenze.web.cerca({ riconoscimento: riconoscimentoRicerca, signal }).catch(() => ({
        stato: "non_disponibile" as const,
        consultataIl: null,
        query: [],
        fonti: [],
        messaggio:
          "La ricerca web non è stata completata: nessun risultato è stato letto.",
        durataMs: 0,
        motore: "nessuno",
        sintesi: null,
      }))
    : Promise.resolve(null);

  // Documentale e web restano in parallelo e vengono emessi appena ciascuno
  // è disponibile: nessuno dei due aspetta l'altro né il controllo finale.
  if (dipendenze.onEvento) {
    const emetti = (evento: EventoProgressivo) =>
      dipendenze.onEvento?.(normalizzaOggettoRisultatoRadiciScan(evento));
    void ricercaPromise.then((esitoRicerca) => {
      emetti({
        evento: "documentale",
        preliminare: true,
        ricerca: esitoRicerca,
        durataMs: Date.now() - documentiAvvio,
      });
    });
    void webPromise.then((esitoWeb) => {
      if (!esitoWeb) return;
      // La sintesi A-E dipende dalle prove documentali e viene calcolata dopo:
      // qui si dichiara esplicitamente che non è ancora disponibile.
      emetti({ evento: "web", preliminare: true, web: { ...esitoWeb, sintesi: null } });
    });
  }

  const barcodePromise =
    codiceBarre && dipendenze.cercaBarcode
      ? dipendenze
          .cercaBarcode(codiceBarre)
          .catch(() => null)
      : Promise.resolve(null);

  const [ricerca, web, barcode] = await Promise.all([
    ricercaPromise,
    webPromise,
    barcodePromise,
  ]);
  const documentiMs = Date.now() - documentiAvvio;

  // L'OCR completo resta disponibile per il referto solo se è arrivato entro
  // il limite: oltre 1,8 s si prosegue con null, senza attendere altro.
  const ocr = ocrPerRicerca;
  const ocrMs = ocr ? ocr.durataMs : Date.now() - ocrAvvio;
  const { etichetta, discrepanze } = estraiEtichetta(ocr, riconoscimento);

  const verifica = verificaDenominazione(riconoscimento, registro, ricerca);
  // La sintesi A-E viene calcolata dopo la verifica: la denominazione può
  // usare la prova ufficiale eAmbrosia, mentre le altre voci usano solo le
  // pagine web realmente lette. La confezione resta sempre separata.
  if (web) {
    web.sintesi = sintetizzaFontiWeb(riconoscimento, web.fonti, verifica.prove);
  }
  const esito = componiEsito({
    riconoscimento,
    verifica,
    versionePrompt: VERSIONE_PROMPT,
  });

  const produttore = verificaProduttore({
    riconoscimento,
    etichetta,
    ocr,
    web,
    prove: verifica.prove,
    lettura: ricerca.lettura,
    discrepanze,
  });

  // Una divergenza media non viene ignorata: abbassa un verificato, perché
  // il dato in etichetta non è confermato da entrambi i metodi.
  const divergenzeMedia = discrepanze.filter((voce) => voce.gravita === "media");
  if (esito.livello === "verificato" && divergenzeMedia.length > 0) {
    esito.livello = "incongruenza_possibile";
    esito.denominazioneVerificata = null;
    esito.verifica = {
      ...esito.verifica,
      livello: "incongruenza_possibile",
      motivazione:
        `${esito.verifica.motivazione} OCR e modello visivo divergono su ${divergenzeMedia.length} ` +
        "campo/i dell'etichetta: il livello verificato non viene mantenuto.",
    };
  }

  const tempi: TempiAnalisi = {
    preprocessamentoMs,
    identificazioneMs,
    ocrMs,
    documentiMs,
    webMs: web?.durataMs ?? 0,
    totaleMs: Date.now() - inizio,
  };

  esito.ocr = ocr;
  // Corsia veloce: conferma locale del registro calabrese, senza rete. Quella
  // calcolata prima del primo evento resta valida; l'OCR può aggiungere un
  // match che il solo modello visivo non aveva letto.
  esito.registroCalabria =
    registroCalabriaIniziale ?? confermaRegistroLocale(riconoscimento, ocr?.testo ?? null);
  // Diciture generiche (PAT, Presidio, BIO, De.Co.) lette in etichetta.
  esito.dicitura = esito.registroCalabria
    ? null
    : cercaDicituraCertificazione({
        prodotto: riconoscimento.prodotto,
        denominazioneProposta: riconoscimento.denominazioneProposta,
        certificazioni: riconoscimento.certificazioni,
        testoOcr: ocr?.testo ?? null,
      });
  esito.etichetta = etichetta;
  esito.discrepanze = discrepanze;
  esito.web = web;
  esito.barcode = barcode;
  esito.produttore = produttore;
  esito.tempi = tempi;

  return {
    esito,
    meta: {
      provider: provider.nome,
      modello: modelloUsato,
      durataMs: identificazioneMs,
      versionePrompt: VERSIONE_PROMPT,
      fasi: tempi,
    },
    avvisiSchema: schema.valore.avvisi,
    improntaImmagine: impronta,
  };
}

export type { Discrepanza };
