import {
  leggiAllegati,
  letturaNonTentata,
  urlAllegatoEAmbrosia,
  type OpzioniLettura,
} from "./documenti";
import { provaParacaduteCalabria } from "./eambrosia-calabria";
import { isUrlProvaUfficiale, type SchemaQualita } from "./fonti";
import type {
  AllegatoEAmbrosia,
  EsitoRicercaDocumentale,
  LetturaDocumentale,
  ProvaDocumentale,
  ProviderRicercaDocumentale,
  RiconoscimentoAi,
  StatoProva,
} from "./tipi";
import {
  denominazioniEquivalenti,
  normalizzaDenominazione,
  normalizzaTesto,
  variantiParola,
} from "./verifica";

/**
 * RadiciScan — ricerca documentale ufficiale.
 *
 * Fonte primaria: eAmbrosia, il registro unionale delle indicazioni
 * geografiche. La ricerca usa l'API pubblica `namelike` e non un motore di
 * ricerca generalista: i dati restituiti sono quelli del registro, con
 * identificativo, stato, atto giuridico e pubblicazioni ufficiali.
 *
 * Regole:
 * - nessun URL costruito con input non codificato;
 * - host fisso, redirect rifiutati, timeout e tetto della risposta;
 * - una prova è `ufficiale` solo se proviene da eAmbrosia;
 * - un errore di rete non viene mai trasformato in "nessuna prova".
 */

const BASE_URL =
  "https://webgate.ec.europa.eu/eambrosia-api/api/v1/geographical-indications";
const HOST_API = "webgate.ec.europa.eu";
// eAmbrosia può essere lento: 10 s sono il budget massimo della ricerca
// iniziale. Un timeout resta distinto da una risposta vuota e non viene
// presentato come prova dell'assenza di una denominazione.
// Misurato sul registro reale il 2026-12-02: ogni chiamata `namelike` impiega
// 9,1 s, quindi 8-9 s interrompevano la quasi totalità delle ricerche.
const TIMEOUT_PREDEFINITO_MS = 10_000;
const MAX_RISPOSTA_BYTES = 1_500_000;
const MAX_QUERY = 4;
const MAX_PROVE = 6;

interface PubblicazioneEAmbrosia {
  text?: unknown;
  uri?: unknown;
}

interface RigaEAmbrosia {
  giIdentifier?: unknown;
  protectedNames?: unknown;
  fileNumber?: unknown;
  countries?: unknown;
  giType?: unknown;
  status?: unknown;
  euProtectionDate?: unknown;
  legalInstrument?: {
    text?: unknown;
    uri?: unknown;
  } | null;
  publications?: unknown;
  removedFlag?: unknown;
  /** Link al disciplinare (documento unico), `uri` = id allegato. */
  singleDocument?: unknown;
  /** Riepiloghi multilingue, `uri` = id allegato. */
  summarySheets?: unknown;
  producerGroupName?: unknown;
  producerGroupAdress?: unknown;
}

export interface OpzioniRicercaEAmbrosia {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  adesso?: () => Date;
  /** Lettura degli allegati: `false` la disattiva e lo dichiara. */
  lettura?: OpzioniLettura | false;
}

function nonVuoto(valore: unknown): string | null {
  return typeof valore === "string" && valore.trim() !== ""
    ? valore.trim()
    : null;
}

function elencoTesti(valore: unknown): string[] {
  if (!Array.isArray(valore)) return [];
  return valore
    .map((voce) => nonVuoto(voce))
    .filter((voce): voce is string => voce !== null);
}

function mappaStato(riga: RigaEAmbrosia): StatoProva {
  if (riga.removedFlag === true) return "rimossa";

  const stato = (nonVuoto(riga.status) ?? "").toLowerCase();
  if (stato === "registered") return "registrata";
  if (stato === "published") return "pubblicata";
  if (stato === "applied") return "in_domanda";
  if (
    stato === "rejected" ||
    stato === "cancelled" ||
    stato === "canceled" ||
    stato === "removed"
  ) {
    return "rimossa";
  }
  return "sconosciuto";
}

function mappaSchema(riga: RigaEAmbrosia): SchemaQualita | null {
  const tipo = (nonVuoto(riga.giType) ?? "").toUpperCase();
  if (tipo === "PDO" || tipo === "DOP") return "DOP";
  if (tipo === "PGI" || tipo === "IGP") return "IGP";
  if (tipo === "TSG" || tipo === "STG") return "STG";
  return null;
}

function titoloPubblicazione(valore: unknown): string | null {
  if (!valore || typeof valore !== "object" || Array.isArray(valore)) {
    return null;
  }
  return nonVuoto((valore as PubblicazioneEAmbrosia).text);
}

function urlPubblicazione(valore: unknown): string | null {
  if (!valore || typeof valore !== "object" || Array.isArray(valore)) {
    return null;
  }
  const url = nonVuoto((valore as PubblicazioneEAmbrosia).uri);
  return url && isUrlProvaUfficiale(url) ? url : null;
}

function identificativoAllegato(valore: unknown): string | null {
  const testo = nonVuoto(valore);
  if (!testo) return null;
  if (/^[0-9]{1,12}$/.test(testo)) return testo;
  const trovato = /\/attachments\/([0-9]{1,12})\/?$/.exec(testo);
  return trovato ? trovato[1] : null;
}

function linkAllegato(valore: unknown): { id: string; titolo: string } | null {
  if (!valore || typeof valore !== "object" || Array.isArray(valore)) return null;
  const link = valore as PubblicazioneEAmbrosia;
  const id = identificativoAllegato(link.uri);
  if (!id) return null;
  return { id, titolo: nonVuoto(link.text) ?? `${id}.pdf` };
}

/**
 * Allegati realmente dichiarati dalla scheda, con l'URL ufficiale costruito
 * sull'identificativo. Si conservano TUTTI i riepiloghi pubblicati, in tutte
 * le lingue, perché la documentazione multilingua può contenere tabelle e
 * riferimenti assenti nella versione italiana.
 */
function allegatiDaRiga(riga: RigaEAmbrosia): AllegatoEAmbrosia[] {
  const allegati: AllegatoEAmbrosia[] = [];
  const visti = new Set<string>();

  const aggiungi = (
    link: { id: string; titolo: string },
    tipo: AllegatoEAmbrosia["tipo"]
  ) => {
    if (visti.has(link.id)) return;
    const url = urlAllegatoEAmbrosia(link.id);
    if (!url) return;
    visti.add(link.id);
    allegati.push({ id: link.id, titolo: link.titolo, url, tipo });
  };

  const disciplinare = linkAllegato(riga.singleDocument);
  if (disciplinare) aggiungi(disciplinare, "disciplinare");

  const riepiloghi = Array.isArray(riga.summarySheets)
    ? riga.summarySheets
        .map((voce) => linkAllegato(voce))
        .filter((voce): voce is { id: string; titolo: string } => voce !== null)
    : [];
  // Tutti i riepiloghi sono documenti pertinenti (multilingua): si conservano
  // tutti, ordinando prima l'italiano e poi l'inglese per leggibilità.
  const riepiloghiOrdinati = [...riepiloghi].sort((a, b) => {
    const peso = (voce: { titolo: string }) =>
      /_IT([._]|$)/i.test(voce.titolo) ? 0 : /_EN([._]|$)/i.test(voce.titolo) ? 1 : 2;
    return peso(a) - peso(b);
  });
  for (const voce of riepiloghiOrdinati) {
    aggiungi(voce, "riepilogo");
  }

  return allegati;
}

function scegliDocumento(
  legale: { text?: unknown; uri?: unknown } | null | undefined,
  pubblicazioni: unknown
): { riferimento: string | null; riferimentoUrl: string | null; documentoUrl: string | null } {
  const riferimento = nonVuoto(legale?.text);
  const riferimentoUrl = isUrlProvaUfficiale(nonVuoto(legale?.uri))
    ? nonVuoto(legale?.uri)
    : null;

  let documentoUrl = riferimentoUrl;
  if (!documentoUrl && Array.isArray(pubblicazioni)) {
    for (const pubblicazione of pubblicazioni) {
      documentoUrl = urlPubblicazione(pubblicazione);
      if (documentoUrl) break;
    }
  }

  const primoTitolo = Array.isArray(pubblicazioni)
    ? pubblicazioni
        .map((pubblicazione) => titoloPubblicazione(pubblicazione))
        .find((titolo): titolo is string => titolo !== null) ?? null
    : null;

  return {
    riferimento: riferimento ?? primoTitolo,
    riferimentoUrl,
    documentoUrl,
  };
}

/**
 * Varianti realmente interrogabili: denominazione proposta, nome commerciale
 * e una sola variazione morfologica della testa finale (Peperone/Peperoni,
 * Fico/Fichi, Patata/Patate). Le query sono già normalizzate e senza etichette
 * di qualità, così DOP/IGP non restringono inutilmente il registro.
 */
export function variantiRicerca(riconoscimento: RiconoscimentoAi): string[] {
  const basi = [
    riconoscimento.denominazioneProposta,
    riconoscimento.prodotto,
  ];

  const query = new Set<string>();
  for (const base of basi) {
    const pulita = normalizzaDenominazione(base ?? "");
    if (pulita.length < 4) continue;
    query.add(pulita);

    // Il registro indicizza il nome distintivo ("Senise", "Cosenza"), non la
    // frase completa: la parte dopo " di " è la variante che restituisce le schede.
    const distintiva = /\sdi\s(.+)$/.exec(pulita);
    // Una sola regione ("Calabria") è condivisa da molte denominazioni e
    // riporta schede estranee: non viene interrogata da sola.
    const DISTINTIVA_GENERICA = new Set(["calabria", "italia", "sicilia"]);
    if (
      distintiva &&
      distintiva[1].length >= 4 &&
      !DISTINTIVA_GENERICA.has(normalizzaTesto(distintiva[1]))
    ) {
      query.add(distintiva[1]);
    }

    // La parola da variare non è sempre l'ultima: in "Peperone di Senise"
    // è la testa. Si prova una variazione per parola, senza generare
    // combinazioni esplosive.
    const parole = pulita.split(" ");
    for (let indice = 0; indice < parole.length; indice += 1) {
      const parola = parole[indice];
      for (const variante of variantiParola(parola)) {
        if (variante === parola) continue;
        query.add(
          [...parole.slice(0, indice), variante, ...parole.slice(indice + 1)].join(" ")
        );
      }
    }
  }

  return [...query].slice(0, MAX_QUERY);
}

function pertinente(
  nome: string,
  denominazione: string,
  prodotto: string
): boolean {
  if (denominazione && denominazioniEquivalenti(nome, denominazione)) {
    return true;
  }

  const nomeNorm = normalizzaDenominazione(nome);
  if (!nomeNorm) return false;

  for (const atteso of [denominazione, prodotto]) {
    const attesoNorm = normalizzaDenominazione(atteso);
    if (!attesoNorm) continue;

    if (
      nomeNorm === attesoNorm ||
      nomeNorm.includes(attesoNorm) ||
      attesoNorm.includes(nomeNorm)
    ) {
      return true;
    }

    const paroleNome = new Set(nomeNorm.split(" "));
    const paroleAttese = attesoNorm.split(" ").filter(Boolean);
    const comuni = paroleAttese.filter((parola) => paroleNome.has(parola)).length;
    if (paroleAttese.length > 0 && comuni / paroleAttese.length >= 0.6) {
      return true;
    }
  }

  return false;
}

function mappaProva(
  riga: RigaEAmbrosia,
  denominazione: string,
  prodotto: string,
  consultataIl: string
): ProvaDocumentale | null {
  const id = nonVuoto(riga.giIdentifier);
  const nome = elencoTesti(riga.protectedNames)[0] ?? null;
  if (!id || !nome || !/^[A-Za-z0-9]+$/.test(id)) return null;
  if (!pertinente(nome, denominazione, prodotto)) return null;

  const stato = mappaStato(riga);
  const schemaQualita = mappaSchema(riga);
  const tipo = nonVuoto(riga.giType) ?? "IG";
  const fileNumber = nonVuoto(riga.fileNumber);
  const paesi = elencoTesti(riga.countries);
  const protezione = nonVuoto(riga.euProtectionDate);
  const documento = scegliDocumento(riga.legalInstrument, riga.publications);

  const scheda =
    `https://ec.europa.eu/agriculture/eambrosia/geographical-indications-register/details/` +
    encodeURIComponent(id);
  if (!isUrlProvaUfficiale(scheda)) return null;

  const estratto = [
    `Scheda ${id}${fileNumber ? `, file ${fileNumber}` : ""}`,
    `stato: ${stato.replaceAll("_", " ")}`,
    `tipo: ${tipo}`,
    paesi.length > 0 ? `paese: ${paesi.join(", ")}` : null,
    protezione ? `protezione UE dal ${protezione}` : null,
    documento.riferimento ? `atto: ${documento.riferimento}` : null,
  ]
    .filter((voce): voce is string => Boolean(voce))
    .join(" · ");

  const esatta = denominazione
    ? denominazioniEquivalenti(nome, denominazione)
    : false;

  return {
    id: `eambrosia:${id}`,
    tipo: "ufficiale",
    denominazione: nome,
    schemaQualita,
    ente: "Commissione europea — DG Agricoltura e sviluppo rurale (eAmbrosia)",
    titolo: `eAmbrosia — ${nome} (${tipo})`,
    url: scheda,
    riferimentoNormativo: documento.riferimento,
    riferimentoUrl: documento.riferimentoUrl,
    documentoUrl: documento.documentoUrl,
    estratto,
    consultataIl,
    allegati: allegatiDaRiga(riga),
    gruppoProduttori: nonVuoto(riga.producerGroupName),
    sedeGruppo: nonVuoto(riga.producerGroupAdress),
    relazione: esatta
      ? `Corrispondenza esatta con la denominazione letta; scheda ufficiale ${id}.`
      : `Denominazione affine restituita dal registro per la ricerca "${denominazione || prodotto}".`,
    stato,
  };
}

function messaggioErroreRete(): string {
  return "La ricerca nel registro eAmbrosia non è stata completata. L'esito non dimostra l'assenza di fonti.";
}

/**
 * Esito con il paracadute calabrese: se il registro non risponde (o non
 * restituisce alcuna scheda) e la denominazione è nella mappa verificata, si
 * mostra la scheda ufficiale con il documento già controllato, dichiarandone
 * l'origine locale. L'esito resta `ok` perché la prova è ufficiale, ma il
 * campo `paracadute` impedisce di congelarlo nella cache trentennale.
 */
function esitoConParacadute(
  riconoscimento: RiconoscimentoAi,
  messaggio: string,
  consultataIl: string,
  query: string[]
): EsitoRicercaDocumentale {
  const prova = provaParacaduteCalabria(riconoscimento);
  if (!prova) return ricercaNonDisponibile(messaggio, consultataIl, query);

  return {
    stato: "ok",
    fonte: "eAmbrosia",
    consultataIl: prova.consultataIl,
    query,
    prove: [prova],
    paracadute: true,
    messaggio:
      `${messaggio} Mostro la scheda ufficiale e il documento eAmbrosia ` +
      `verificati in locale il ${prova.consultataIl}: non è una consultazione ` +
      "in tempo reale del registro.",
    lettura: letturaNonTentata(
      "Il registro eAmbrosia non ha risposto: nessun allegato è stato letto. " +
        "Il documento ufficiale resta raggiungibile dalla scheda verificata.",
      prova.consultataIl
    ),
  };
}

export function ricercaNonEseguita(
  messaggio = "Ricerca documentale non eseguita."
): EsitoRicercaDocumentale {
  return {
    stato: "non_eseguita",
    fonte: null,
    consultataIl: null,
    query: [],
    prove: [],
    messaggio,
    lettura: null,
  };
}

export function ricercaNonDisponibile(
  messaggio = messaggioErroreRete(),
  consultataIl: string | null = null,
  query: string[] = []
): EsitoRicercaDocumentale {
  return {
    stato: "non_disponibile",
    fonte: "eAmbrosia",
    consultataIl,
    query,
    prove: [],
    messaggio,
    lettura: null,
  };
}

async function leggiJsonLimitato(risposta: Response): Promise<unknown> {
  const lunghezza = Number(risposta.headers.get("content-length") ?? "");
  if (Number.isFinite(lunghezza) && lunghezza > MAX_RISPOSTA_BYTES) {
    throw new Error("Risposta eAmbrosia troppo grande.");
  }

  const testo = await risposta.text();
  if (testo.length > MAX_RISPOSTA_BYTES) {
    throw new Error("Risposta eAmbrosia troppo grande.");
  }

  try {
    return JSON.parse(testo);
  } catch {
    throw new Error("Risposta eAmbrosia non JSON.");
  }
}

/**
 * Cache in memoria delle risposte eAmbrosia: una denominazione già cercata
 * nell'ultima ora non viene richiesta di nuovo. Il registro cambia raramente
 * e la latenza `namelike` è il collo di bottiglia della scansione.
 */
const CACHE_QUERY_TTL_MS = 60 * 60 * 1000;
const CACHE_QUERY_MAX = 200;
const cacheQuery = new Map<
  string,
  { scadenza: number; righe: RigaEAmbrosia[] }
>();

async function cercaQuery(
  query: string,
  signal: AbortSignal,
  fetchImpl: typeof fetch,
  usaCache: boolean
): Promise<RigaEAmbrosia[]> {
  const chiave = query.trim().toLocaleLowerCase("it");
  const salvata = usaCache ? cacheQuery.get(chiave) : undefined;
  if (salvata && salvata.scadenza > Date.now()) return salvata.righe;

  const url = new URL(BASE_URL);
  if (url.protocol !== "https:" || url.hostname !== HOST_API) {
    throw new Error("Endpoint eAmbrosia non valido.");
  }
  url.search = new URLSearchParams({ namelike: query, lang: "it" }).toString();

  const risposta = await fetchImpl(url.toString(), {
    method: "GET",
    headers: { Accept: "application/json" },
    redirect: "error",
    cache: "no-store",
    signal,
  });

  if (!risposta.ok) {
    throw new Error(`eAmbrosia ha risposto ${risposta.status}.`);
  }

  const payload = await leggiJsonLimitato(risposta);
  if (!Array.isArray(payload)) {
    throw new Error("Formato eAmbrosia inatteso.");
  }

  const righe = payload.filter(
    (riga): riga is RigaEAmbrosia =>
      Boolean(riga) && typeof riga === "object" && !Array.isArray(riga)
  );

  if (usaCache) {
    if (cacheQuery.size >= CACHE_QUERY_MAX) {
      const prima = cacheQuery.keys().next().value;
      if (prima) cacheQuery.delete(prima);
    }
    cacheQuery.set(chiave, { scadenza: Date.now() + CACHE_QUERY_TTL_MS, righe });
  }

  return righe;
}

export function creaRicercaEAmbrosia(
  opzioni: OpzioniRicercaEAmbrosia = {}
): ProviderRicercaDocumentale {
  const fetchImpl = opzioni.fetchImpl ?? fetch;
  // La cache vale per il trasporto reale: un `fetchImpl` iniettato (test,
  // diagnostica) descrive un ambiente diverso e non deve riusare le risposte.
  const usaCache = !opzioni.fetchImpl;
  const timeoutMs = opzioni.timeoutMs ?? TIMEOUT_PREDEFINITO_MS;
  const adesso = opzioni.adesso ?? (() => new Date());

  return {
    nome: "eAmbrosia",
    async cerca({ riconoscimento, signal }) {
      // BIO non è una denominazione di origine e non è iscritto in eAmbrosia:
      // interrogare il registro restituirebbe solo schede estranee e un falso
      // "schema non compatibile". La dicitura biologica resta quella letta in
      // etichetta, con il codice dell'organismo di controllo.
      if (riconoscimento.schemaProposto === "BIO") {
        return ricercaNonEseguita(
          "Il biologico non è una denominazione iscritta in eAmbrosia: nessuna ricerca nel registro. " +
            "La dicitura BIO resta quella letta in etichetta e non è una certificazione verificata dal servizio."
        );
      }

      const query = variantiRicerca(riconoscimento);
      const consultataIl = adesso().toISOString().slice(0, 10);

      if (query.length === 0) {
        return ricercaNonEseguita(
          "Nessuna denominazione o nome prodotto utilizzabile per la ricerca."
        );
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const annulla = () => controller.abort();
      signal?.addEventListener("abort", annulla, { once: true });
      if (signal?.aborted) controller.abort();

      try {
        const esiti = await Promise.allSettled(
          query.map((voce) => cercaQuery(voce, controller.signal, fetchImpl, usaCache))
        );
        // Il timeout di questa fase protegge soltanto le chiamate al registro.
        // La lettura PDF ha un budget autonomo in leggiAllegati: lasciare attivo
        // questo timer taglierebbe i documenti dopo i 4,2 s della ricerca.
        clearTimeout(timer);

        const righe: RigaEAmbrosia[] = [];
        let errori = 0;
        for (const esito of esiti) {
          if (esito.status === "fulfilled") righe.push(...esito.value);
          else errori += 1;
        }

        if (errori === esiti.length) {
          return esitoConParacadute(
            riconoscimento,
            messaggioErroreRete(),
            consultataIl,
            query
          );
        }

        const visti = new Set<string>();
        const prove: ProvaDocumentale[] = [];
        for (const riga of righe) {
          const prova = mappaProva(
            riga,
            riconoscimento.denominazioneProposta ?? "",
            riconoscimento.prodotto,
            consultataIl
          );
          if (!prova || visti.has(prova.id)) continue;
          visti.add(prova.id);
          prove.push(prova);
        }

        // Prima la prova con il documento ufficiale (una domanda in corso
        // non ne ha), poi le corrispondenze esatte e le denominazioni
        // registrate; il resto resta un riscontro parziale, mai un
        // "verificato" automatico.
        prove.sort((a, b) => {
          const documentoA = a.documentoUrl ? 1 : 0;
          const documentoB = b.documentoUrl ? 1 : 0;
          if (documentoA !== documentoB) return documentoB - documentoA;
          const esattaA = a.relazione.startsWith("Corrispondenza esatta") ? 1 : 0;
          const esattaB = b.relazione.startsWith("Corrispondenza esatta") ? 1 : 0;
          if (esattaA !== esattaB) return esattaB - esattaA;
          const registrataA = a.stato === "registrata" ? 1 : 0;
          const registrataB = b.stato === "registrata" ? 1 : 0;
          return registrataB - registrataA;
        });

        if (prove.length === 0 && errori > 0) {
          return esitoConParacadute(
            riconoscimento,
            messaggioErroreRete(),
            consultataIl,
            query
          );
        }

        // Il registro ha risposto ma non ha restituito la denominazione
        // calabrese: la mappa verificata evita una scheda vuota quando il
        // nome è comunque iscritto (varianti grafiche, coda geografica).
        if (prove.length === 0) {
          const paracadute = esitoConParacadute(
            riconoscimento,
            "Il registro eAmbrosia non ha restituito la denominazione cercata.",
            consultataIl,
            query
          );
          if (paracadute.paracadute) {
            paracadute.lettura = letturaNonTentata(
              "Nessun allegato è stato letto: la scheda ufficiale è quella verificata in locale.",
              paracadute.consultataIl ?? consultataIl
            );
            return paracadute;
          }
        }

        const proveFinali = prove.slice(0, MAX_PROVE);

        // Lettura documentale: solo sulla prova pertinente, con budget
        // separato. Senza allegati si dichiara `non_tentata`, non "letta".
        let lettura: LetturaDocumentale | null = null;
        if (opzioni.lettura !== false) {
          const provaDaLeggere =
            proveFinali.find((prova) => prova.stato === "registrata") ??
            proveFinali[0] ??
            null;

          if (!provaDaLeggere || provaDaLeggere.allegati.length === 0) {
            lettura = letturaNonTentata(undefined, consultataIl);
          } else {
            try {
              lettura = await leggiAllegati(provaDaLeggere.allegati, {
                // Lo stesso transport della ricerca: nei test il finto
                // `fetchImpl` deve valere anche per gli allegati.
                fetchImpl,
                ...(opzioni.lettura ?? {}),
                signal: controller.signal,
              });
            } catch {
              lettura = {
                stato: "non_disponibile",
                documenti: [],
                pagineLette: 0,
                pagineTotali: null,
                consultataIl,
                messaggio:
                  "La lettura degli allegati eAmbrosia non è stata completata: nessun documento è stato letto.",
                notaPagine: null,
              };
            }
          }
        }

        return {
          stato: "ok",
          fonte: "eAmbrosia",
          consultataIl,
          query,
          prove: proveFinali,
          messaggio:
            errori > 0
              ? "Alcune varianti della ricerca non hanno risposto; i documenti mostrati sono quelli recuperati."
              : null,
          lettura,
        };
      } catch {
        return esitoConParacadute(
          riconoscimento,
          messaggioErroreRete(),
          consultataIl,
          query
        );
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener("abort", annulla);
      }
    },
  };
}
