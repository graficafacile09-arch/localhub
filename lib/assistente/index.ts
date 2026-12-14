import {
  attributoCanonicoPino,
  rilevaLinguaConversazionePino,
  rilevaLinguaPino,
  normalizzaQueryCatalogo,
} from "./understanding";
import {
  canonicalizzaChipPino,
  decidiDominioPino,
  strumentoTerritorioFilierePino,
  richiestaConoscenzaPino,
  isExplicitFoodProductRequest,
  richiestaCinemaPino,
  richiestaRistorazionePino,
  richiestaParchiPino,
  isRichiestaChefSommelierOTerritorio,
  richiestaStagionalitaPino,
  richiestaItinerarioGuidaPino,
} from "./routing-policy";
import { ATTIVITA_CATALOGO_PINO, soggettoAlimentarePino } from "./lexicon";
import { traduciDomandaUtenteInItaliano } from "./traduzione-risposta";
import {
  richiestaAbbinamentoVinoPino,
  rispostaAbbinamentoVinoPino,
  terminiRicercaViniPino,
  vinoCalabreseCatalogoPino,
} from "./abbinamenti-vino";
import {
  consiglioChefRapidoPino,
  richiestaCucinaPino,
  rispostaChefSommelierPino,
  terminiRicercaProdottoCucinaPino,
  terminiRicercaVinoCucinaPino,
} from "./chef-sommelier";
import {
  messaggioBisognoSenzaLocaliPino,
  messaggioBisognoVuotoPino,
  messaggioCondizioneAlimentarePino,
  messaggioRistorazioneVuotaPino,
  messaggioQualificazioneRilassataPino,
  messaggioAttributoNonDocumentatoPino,
  messaggioPrezziPino,
  messaggioRestrizioneAlimentarePino,
  messaggioVuotoConCatalogoPino,
  messaggioNessunaAttivitaApertaPino,
  messaggioOrdineNonDisponibilePino,
  richiestaOrdinePino,
} from "./messaggi-pino";
import {
  applicaCorrezioniPino,
  correzioniAppresePino,
  messaggioCorrezionePino,
  registraCorrezionePino,
  rilevaCorrezionePino,
  type CorrezioneRilevataPino,
} from "./apprendimento";
import { alternativeBisognoPino, rilevaBisognoPino } from "./bisogni";
import { rispostaIdentitaPino } from "./identity";
import { costruisciEntitaCorrentePino, slugEntitaCorrente } from "./entita-corrente";
import { rispostaSalutoPino, rispostaRelazionalePino, rispostaPreferenzaLinguaPino } from "./greetings";
import {
  CATEGORIE_REGALO,
  isGenericGiftRequest,
  ordinaCategorieRegaloPino,
  prodottoCorrispondeCategoriaRegalo,
} from "./gift-retrieval";
/**
 * LocalHub — Assistente AI: Orchestratore
 *
 * Flusso (2 chiamate LLM, come da analisi):
 *   1. comprensione intenzione + scelta dei tool (JSON) usando TUTTA la
 *      conversazione recente ("e sotto i 300?" viene risolto col contesto);
 *   2. esecuzione dei tool (retrieval su dati pubblici, riuso funzioni esistenti);
 *   3. contesto strutturato dei risultati → risposta finale dell'AI.
 *
 * Usa GROQ_API_KEY e GROQ_MODEL (default openai/gpt-oss-120b), timeout su ogni
 * chiamata e budget condiviso per richiesta. Fallback: se la selezione tool fallisce
 * → searchAll sulla domanda; se la risposta finale fallisce → elenco testuale
 * dei risultati recuperati. Nessuna scrittura su DB.
 *
 * @module lib/assistente/index
 */

import {
  searchStores,
  searchProducts,
  contaAttivitaCatalogoPino,
  searchOffers,
  searchEvents,
  searchNews,
  searchContent,
  searchTerritorio,
  searchFiliere,
  getCategoriesList,
  searchAll,
  getWeatherCastrovillari,
  searchPharmacies,
  inTurnoFarmacia,
  orariPerNegozi,
  ordinaProdottiPerBudget,
  prodottoRispettaBudgetPino,
  rilevaBudgetIndicativoPino,
  prezzoNumerico,
  filtraProdottiPerAttributiPino,
  filtraDessertRichiestoPino,
  filtraProdottiPerDisponibilitaPino,
  notaDisponibilitaProdottiPino,
  fraseQualificazionePino,
  qualificazioneDocumentataPino,
  rilevaRichiestaServizioPino,
  serviziRichiestiPino,
  CONTRATTI_STRUMENTO,
  validaToolParams,
  type AttributiProdottoPino,
  type EsitoAttributiProdottiPino,
  type RichiestaServizioPino,
  type ServizioAttivoPino,
  type ProdottoConVariantiPino,
  type ToolParams,
  type StrumentoPino,
  negozioAttivitaCompatibilePino,
  negozioProfessioneCompatibilePino,
  riepilogoCategorieCatalogoPino,
  prodottoDocumentaRestrizionePino,
  allergeneAlimentarePino,
  condizioneAlimentarePino,
  pulisciCorniceRicercaPino,
  restrizioneAlimentareRigidaPino,
} from "./tools";
import {
  costruisciSystemPromptPino,
  dominioPromptPino,
  filtraStoricoPerDominio,
  filtraStoricoPerProdotto,
  nomeProdottoDaDomandaScheda,
  buildToolSelectionPrompt,
  buildNativeFunctionCallingPrompt,
  buildContextoRisultati,
  buildFinalPrompt,
  type RisultatiRecuperati,
} from "./prompt";
import { extractJsonFromText } from "@/lib/product-assistant/providers/utils";
import {
  callGroqText,
  callGroqFunctionCalling,
  type GroqFunctionCallingParams,
  type GroqHistoryMessage,
} from "@/lib/ai/groq";
import { isAttractionNameQuery, searchAttractions } from "./attrazioni";
import { trovaRispostaFaqPino } from "./faq";
import {
  richiestaIstruzioniInternePino,
  richiestaLinguaParlataPino,
  rilevaAzioneNonDisponibilePino,
  rispostaAzioneNonDisponibilePino,
  rispostaCapacitaLinguaPino,
  rispostaIstruzioniInternePino,
  rispostaServizioNonCopertoPino,
  servizioNonCopertoPino,
} from "./capacita";
import { normalizza } from "@/lib/text-utils";
import type { NegozioRicerca, ProdottoRicerca } from "@/lib/ricerca-ai";
import {
  cittaMeteoNonCopertaPino,
  normalizzaRichiesta,
  pianoIntentoLocale,
  rispostaOraDataPino,
} from "./local-intents";
import { rilevaPeriodoEventiPino } from "./eventi-periodo";
import {
  estraiSoggettoInfoAttivitaPino,
  estraiSoggettoServiziAttivitaPino,
  filtraNegoziNominatiPino,
  giornoRichiestoPino,
  nomeNegozioNominatoPino,
  rilevaRichiestaInfoAttivitaPino,
  rilevaRichiestaServiziAttivitaPino,
  rimuoviNomeNegozioPino,
  rispostaInfoAttivitaPino,
} from "./info-attivita";
import {
  analizzaIntentoPino,
  pianoIntento,
  descriviIntento,
  type PinoIntent,
  type PinoIntentAnalysis,
} from "./intent";
import { recuperaMemoria, registraEsitoMemoria } from "./memoria";
import {
  caricaProdottiAttiviCatalogo,
  applicaLinkCatalogoInRisposta,
} from "./auto-linker-catalogo";
import {
  recuperaSuggerimentiCatalogoDinamici,
  componiRispostaChefPino,
  selezionaProdottiSuggeritiPino,
  famigliaProdottoPino,
      vinoDaAppendereAlimento,
        mancaRicettaAlimento,
    ricettaCalabreseDiRiserva,
  estraiNomeProdottoPulito,
} from "./suggerimenti-catalogo";
import { garantisciVinoAbbinatoPino } from "./garanzia-vino";
import {
  cercaRicettaTradizionaleCalabrese,
  componiRicettaTradizionalePino,
  contieneErroreCarneDiCavalloPino,
  formattaRicettaTradizionalePerPrompt,
  idsRicetteGiaPropostePino,
  ricettePerProdotto,
  richiedeAltraRicettaPino,
} from "./ricettario-calabrese";
import {
  cercaItinerarioNaturalisticoCalabrese,
  contestoSenzaSchedeTerritorio,
  formattaItinerarioNaturalisticoPerPrompt,
  formattaItinerarioNaturalisticoRisposta,
  idsItinerariGiaPropostiPino,
  itinerarioVuoleCibo,
  richiedeAltroItinerarioPino,
  richiedeItinerarioNaturalisticoPino,
} from "./itinerari-calabresi";
import {
  bloccoGastronomiaProdottoPino,
  categoriaGastronomicaPino,
  ricettaFallbackPerVino,
  rispostaDeterministicaSchedaProdottoPino,
  rispostaFallbackMielePino,
  trovaProdottoSchedaPino,
} from "./prodotti-pino";
import {
  rispostaMemoriaProdottoPino,
  trovaSchedaVerificataPino,
} from "./memoria-prodotti-pino";
import {
  recuperaContestoTerritorioESito,
  formattaContestoTerritorioESito,
  rispostaStagionalitaPino,
} from "./conoscenza-territorio-sito";
import {
  rilevaDomandaAggregata,
  rilevaConteggioAttivitaPino,
  rilevaRichiestaVariantiProdottoPino,
  estraiSoggettoVariantiPino,
  risolviSoggettoAggregato,
  prodottoCorrispondeQualificatore,
  componiRispostaAggregata,
  componiRispostaConteggioAttivitaPino,
} from "./aggregata";
import {
  analizzaComprensionePino,
  arricchisciRichiestaConContesto,
  costruisciStatoConversazionale,
  fallbackPlan,
  pianoLocaleIntelligente,
  fondiVincoliPino,
  interpretaRichiestaPino,
  estraiPrezzoEsplicitoPino,
  applicaLimitiEsplicitiPianoPino,
  limitiVincolantiPino,
  usaFastPathSemantico,
  type PinoSemanticPlan,
} from "./semantica";
import {
  chiamataAIConBudgetPino,
  creaBudgetAIPino,
  tempoRestanteAIPino,
} from "./budget-ai";
import {
  componiRispostaConoscenzaPino,
} from "./conoscenza-discorsiva";
import type { PinoUnderstanding } from "./understanding";
import {
  correggiTokenCatalogo,
  richiestaApertaOra,
  richiestaPrezzoSenzaSoggettoPino,
} from "./understanding";
import {
  rilevaFollowUp,
  rilevaRiferimentoRisultatoPino,
  soggettoPrecedente,
  apertoOra,
  motivoCategoria,
  type FollowUp,
  type FollowUpTipo,
} from "./conversazione";
import {
  TOOL_DEFINITIONS,
  buildNativeToolDeclarations,
  directReplyAmmessoPino,
  parametriObbligatoriPresentiPino,
  parseNativeFunctionCalls,
} from "./function-calling";
import { creaOsservazioneTier0 } from "./shadow/integrazione";
import { shadowTier0Attivo, type DipendenzeTier0 } from "./shadow/tier0";

// ─── Tipi pubblici ───────────────────────────────────────────────────────────

export type MessaggioAssistente = {
  role: "user" | "assistant";
  content: string;
};

export interface RispostaAssistente {
  risposta: string;
  negozi: NegozioRicerca[];
  prodotti: ProdottoRicerca[];
  /** Notizie pubbliche restituite dal tool; la risposta testuale le cita. */
  notizie?: Awaited<ReturnType<typeof searchNews>>;
  /** Contenuti editoriali pubblici restituiti dal tool. */
  contenuti?: Awaited<ReturnType<typeof searchContent>>;
  /** Parchi e territori con riconoscimenti DOP/IGP/PAT. */
  territori?: ReturnType<typeof searchTerritorio>;
  filiere?: ReturnType<typeof searchFiliere>;
  processingMs: number;
  source: "assistente";
  /**
   * Quanti risultati ha trovato il turno su *tutte* le fonti (negozi,
   * prodotti, offerte, eventi, notizie, contenuti...). Serve alla chat quando i
   * risultati non stanno in un elenco del payload ma solo nel testo: senza
   * questo numero lo stato d'animo di Pino non saprebbe distinguere una
   * risposta piena da una ricerca a vuoto.
   */
  risultatiTrovati?: number;
  /**
   * Il turno ha invocato almeno uno strumento, cioè ha cercato davvero. Serve
   * alla chat per distinguere una ricerca a vuoto (triste) da un saluto, una
   * cortesia o una risposta diretta (neutro): l'intento da solo non basta,
   * perché il classificatore ripiega su "product" anche su «ciao».
   */
  ricercaEseguita?: boolean;
  /** Intento riconosciuto da Pino Intent Layer v1 (osservabilità/test). */
  intent?: PinoIntent;
  /** Follow-up conversazionale applicato (Pino Conversazionale v1). */
  followUp?: FollowUpTipo;
  /** Ramo deterministico che ha chiuso il turno (telemetria). */
  motivoUscita?: string;
}

/**
 * Dipendenze di produzione della Shadow Tier 0: stesse funzioni del runtime,
 * nessuna estrazione o verifica di prezzo duplicata.
 */
function dipendenzeShadowTier0(): DipendenzeTier0 {
  return {
    estraiPrezzo: estraiPrezzoEsplicitoPino,
    rispettaBudget: (prodotto, limiti) =>
      prodottoRispettaBudgetPino(prodotto as ProdottoRicerca, limiti),
    prezzoNumerico,
  };
}

// ─── Configurazione LLM ──────────────────────────────────────────────────────

export type ToolInvocation = {
  tool?: string;
  params?: ToolParams;
};

export type NativeFunctionCallingProvider = (
  input: GroqFunctionCallingParams
) => Promise<{ calls?: unknown; text?: string }>;

export type EsitoSelezioneNativaPino =
  | { ok: true; invocazioni: ToolInvocation[]; directReply: string | null; scartate: string[] }
  | { ok: false; motivo: string; scartate: string[] };

const STRUMENTI_NATIVI_AMMESSI: ReadonlySet<string> = new Set(
  TOOL_DEFINITIONS.filter((definizione) => definizione.exposed).map(
    (definizione) => definizione.name
  )
);

/**
 * P1.1 — selezione nativa sperimentale.
 *
 * Il provider restituisce soltanto function call. Qui vengono applicati:
 * allowlist, parametri obbligatori, validazione TypeScript, budget
 * deterministico e limite di 3 invocazioni. Nessuna esecuzione avviene in
 * questo livello e nessun testo del modello viene registrato.
 */
/**
 * Timeout del function calling: sotto la scadenza del percorso AI (25 s in
 * route.ts), così il fallback classico ha ancora tempo di rispondere.
 */
export const TIMEOUT_FUNCTION_CALLING_PINO_MS = 18_000;

export async function selezionaStrumentiNativoPino(
  input: {
    systemPrompt: string;
    userPrompt: string;
    history?: GroqHistoryMessage[];
    limiti: { minPrice: number | null; maxPrice: number | null } | null;
    surface?: string | null;
    intent?: string | null;
    followUp?: boolean;
    deadlineMs?: number;
    signal?: AbortSignal;
  },
  provider: NativeFunctionCallingProvider = callGroqFunctionCalling
): Promise<EsitoSelezioneNativaPino> {
  let risposta: { calls?: unknown; text?: string };
  try {
    risposta = await provider({
      systemPrompt: input.systemPrompt,
      userPrompt: input.userPrompt,
      history: input.history,
      declarations: buildNativeToolDeclarations(),
      maxTokens: 450,
      temperature: 0.1,
      timeoutMs: TIMEOUT_FUNCTION_CALLING_PINO_MS,
      deadlineMs: input.deadlineMs,
      signal: input.signal,
    });
  } catch {
    // Il provider non ha prodotto una risposta utilizzabile. Il chiamante
    // riproverà con il percorso JSON legacy, entro lo stesso budget di 2.
    return { ok: false, motivo: "provider_error", scartate: [] };
  }

  const scartate: string[] = [];
  const candidate: ToolInvocation[] = [];
  for (const call of parseNativeFunctionCalls(risposta.calls).slice(0, 3)) {
    if (!STRUMENTI_NATIVI_AMMESSI.has(call.name)) {
      scartate.push(call.name);
      continue;
    }
    if (!parametriObbligatoriPresentiPino(call.name, call.args)) {
      scartate.push(call.name);
      continue;
    }
    candidate.push({ tool: call.name, params: { ...call.args } as ToolParams });
  }

  const validazione = validaInvocazioniPino(candidate, {
    followUp: input.followUp,
  });
  const invocazioni = applicaBudgetVincolantePino(
    validazione.invocazioni,
    input.limiti
  );
  scartate.push(...validazione.scartate, ...validazione.parametriScartati);

  if (invocazioni.length > 0) {
    return { ok: true, invocazioni, directReply: null, scartate };
  }

  const testo = typeof risposta.text === "string" ? risposta.text.trim() : "";
  if (
    testo &&
    directReplyAmmessoPino({ surface: input.surface, intent: input.intent })
  ) {
    return { ok: true, invocazioni: [], directReply: testo, scartate };
  }

  return {
    ok: false,
    motivo: testo ? "direct_reply_non_ammesso" : "nessuna_selezione",
    scartate,
  };
}

// ─── S1-A: contratto al confine e deduplica delle invocazioni ───────────────
//
// I tool validano già i propri parametri; qui la stessa validazione viene
// applicata PRIMA del dispatch, insieme a un'allowlist esplicita dei nomi.
// Un nome sconosciuto (il modello può inventarlo) viene rifiutato e segnalato:
// non consuma il budget delle 3 invocazioni e non resta un'esecuzione vuota
// silenziosa. Nessuna firma pubblica cambia.

import { cercaConoscenzaSito, type RisultatoConoscenza } from "@/lib/conoscenza/cerca";

/** Nomi di strumento realmente gestiti dal dispatcher (`eseguiTool`). */
export const STRUMENTI_PINO_VALIDI: readonly StrumentoPino[] = [
  "searchStores",
  "searchProducts",
  "searchOffers",
  "searchEvents",
  "searchNews",
  "searchContent",
  "searchConoscenza",
  "searchTerritorio",
  "searchFiliere",
  "searchAll",
  "getCategories",
  "getWeather",
  "searchPharmacies",
  "searchGiftCategories",
];

export function nomeStrumentoPinoValido(nome: unknown): nome is StrumentoPino {
  if (typeof nome !== "string") return false;
  return STRUMENTI_PINO_VALIDI.includes(nome.trim() as StrumentoPino);
}

/**
 * M5-B — Strumenti esenti dal filtro dei parametri svuotati.
 *
 * `getWeather` e `getCategories` non leggono parametri: una chiave inventata
 * non cambia l'esecuzione, quindi scartarle spegnerebbe meteo e categorie.
 * `searchPharmacies` ha un default sicuro (`stato: "turno"`): il suo parametro
 * svuotato resta un'esecuzione voluta.
 */
const STRUMENTI_SENZA_FILTRO_SVUOTATI_PINO: ReadonlySet<StrumentoPino> = new Set<StrumentoPino>([
  "getWeather",
  "getCategories",
  "searchPharmacies",
]);

/**
 * M5-B — Distingue i parametri originariamente assenti da quelli forniti e poi
 * eliminati per intero dalla validazione.
 *
 * Restano valide: parametri assenti, `{}`, `query` vuota o `null` (ricerca
 * generica intenzionale: tutte le offerte / tutti gli eventi), voci vuote come
 * `esclusioni: []` e qualunque esito che conservi almeno un parametro valido.
 * Viene scartata solo l'invocazione che aveva valori effettivamente forniti
 * (non vuoti) e che dopo la validazione non ha più nessun parametro: eseguirla
 * trasformerebbe una ricerca specifica in una ricerca generica involontaria.
 */
export function parametriInvocazioneSvuotatiPino(
  strumento: StrumentoPino,
  originale: unknown,
  esito: { params: ToolParams }
): boolean {
  if (STRUMENTI_SENZA_FILTRO_SVUOTATI_PINO.has(strumento)) return false;
  if (!CONTRATTI_STRUMENTO[strumento]?.length) return false;
  if (!originale || typeof originale !== "object" || Array.isArray(originale)) return false;
  const forniti = originale as Record<string, unknown>;
  const chiavi = Object.keys(forniti);
  if (chiavi.length === 0) return false;
  if (Object.keys(esito.params).length > 0) return false;
  // Regola B: `query: null` / `query: ""` sono una ricerca generica voluta,
  // non una richiesta specifica rimasta senza parametri.
  if ("query" in forniti) {
    const query = forniti.query;
    if (query === null || query === undefined) return false;
    if (typeof query === "string" && !query.trim()) return false;
  }
  return chiavi.some((chiave) => {
    const valore = forniti[chiave];
    if (valore === null || valore === undefined) return false;
    if (typeof valore === "string" && !valore.trim()) return false;
    if (Array.isArray(valore) && valore.length === 0) return false;
    return true;
  });
}

/**
 * Rifiuta i nomi fuori allowlist e valida i parametri prima del dispatch.
 * Restituisce anche i nomi scartati (contratto e M5-B), per una traccia nei log.
 *
 * M5-B — Con `opzioni.followUp` il filtro dei parametri svuotati è disattivato:
 * i piani follow-up usano `{}` o una query valida, e uno scarto lascerebbe la
 * conversazione sul soggetto precedente senza alcuna risposta.
 */
export function validaInvocazioniPino(
  invocazioni: ToolInvocation[],
  opzioni?: { followUp?: boolean }
): {
  invocazioni: ToolInvocation[];
  scartate: string[];
  parametriScartati: string[];
} {
  const elenco = Array.isArray(invocazioni) ? invocazioni : [];
  const valide: ToolInvocation[] = [];
  const scartate: string[] = [];
  const parametriScartati: string[] = [];
  for (const invocazione of elenco) {
    const nome = typeof invocazione?.tool === "string" ? invocazione.tool.trim() : "";
    if (!nomeStrumentoPinoValido(nome)) {
      scartate.push(nome || "(senza nome)");
      continue;
    }
    const esito = validaToolParams(nome, invocazione.params ?? {});
    if (!opzioni?.followUp && parametriInvocazioneSvuotatiPino(nome, invocazione.params, esito)) {
      parametriScartati.push(nome);
      continue;
    }
    valide.push({ tool: nome, params: esito.params });
  }
  return { invocazioni: valide, scartate, parametriScartati };
}

/** Parametri in forma canonica: chiavi ordinate, `undefined` omesso. */
function parametriCanoniciPino(valore: unknown): unknown {
  if (Array.isArray(valore)) return valore.map(parametriCanoniciPino);
  if (valore && typeof valore === "object") {
    const oggetto = valore as Record<string, unknown>;
    const ordinato: Record<string, unknown> = {};
    for (const chiave of Object.keys(oggetto).sort()) {
      const canonico = parametriCanoniciPino(oggetto[chiave]);
      if (canonico !== undefined) ordinato[chiave] = canonico;
    }
    return ordinato;
  }
  return valore;
}

/**
 * Deduplica le invocazioni realmente identiche (stesso nome + stessi parametri,
 * con chiavi in ordine canonico) conservando l'ordine originale. Le invocazioni
 * dello stesso strumento con parametri diversi restano tutte.
 */
export function deduplicaInvocazioniPino(invocazioni: ToolInvocation[]): ToolInvocation[] {
  const elenco = Array.isArray(invocazioni) ? invocazioni : [];
  const visti = new Set<string>();
  const uniche: ToolInvocation[] = [];
  for (const invocazione of elenco) {
    const nome = String(invocazione?.tool ?? "").trim();
    const chiave = `${nome}|${JSON.stringify(parametriCanoniciPino(invocazione?.params ?? {}))}`;
    if (visti.has(chiave)) continue;
    visti.add(chiave);
    uniche.push(invocazione);
  }
  return uniche;
}

/**
 * M5-A — Una selezione è utilizzabile quando ha prodotto qualcosa di
 * azionabile: una risposta diretta già pronta (chiacchiera, identità,
 * piattaforma) oppure almeno un'invocazione tool con nome valido.
 *
 * `tools: []` senza `directReply` NON è una "nessuna ricerca voluta": il
 * prompt riserva quel caso alla conversazione, che arriva sempre con
 * `directReply`. Senza risposta e senza tool la selezione è fallita e deve
 * valere il recupero di sicurezza già esistente (searchAll → messaggio S19).
 */
export function selezioneUtilizzabilePino(
  invocazioni: ToolInvocation[],
  directReply: string | null | undefined
): boolean {
  if (typeof directReply === "string" && directReply.trim()) return true;
  const elenco = Array.isArray(invocazioni) ? invocazioni : [];
  return elenco.some(
    (invocazione) =>
      typeof invocazione?.tool === "string" && invocazione.tool.trim().length > 0
  );
}

// ─── Provider AI unico: Groq ────────────────────────────────────────────────
// Le chiamate testuali/JSON e il Function Calling usano lo stesso provider.
// Gli errori vengono gestiti dai fallback deterministici già presenti in Pino.

// ─── Normalizzazione messaggi ────────────────────────────────────────────────

/**
 * Attesa limitata per letture accessorie (memoria, correzioni): se scade,
 * la richiesta prosegue con il valore di ripiego senza bloccare la risposta.
 */
async function conTimeoutPino<T>(promessa: Promise<T>, ms: number, ripiego: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const scadenza = new Promise<T>((risolvi) => {
    timer = setTimeout(() => {
      console.warn(`[pino] timeout ${ms}ms: uso il valore di ripiego`);
      risolvi(ripiego);
    }, ms);
  });
  try {
    return await Promise.race([
      promessa.catch((errore) => {
        console.warn("[pino] provider_error in lettura accessoria:", errore instanceof Error ? errore.message : errore);
        return ripiego;
      }),
      scadenza,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

function normalizzaMessaggi(messages: MessaggioAssistente[]): MessaggioAssistente[] {
  return (messages ?? [])
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .map((m) => ({ role: m.role, content: m.content.trim() }))
    .slice(-12);
}

// ─── Esecuzione dei tool scelti dall'LLM ─────────────────────────────────────

async function eseguiTool(
  nome: string,
  params: ToolParams,
  fallbackQuery: string
): Promise<{
  negozi: NegozioRicerca[];
  prodotti: ProdottoRicerca[];
  offerte: Awaited<ReturnType<typeof searchOffers>>;
  eventi: Awaited<ReturnType<typeof searchEvents>>;
  notizie: Awaited<ReturnType<typeof searchNews>>;
  contenuti: Awaited<ReturnType<typeof searchContent>>;
  conoscenza?: RisultatoConoscenza[];
  territori?: ReturnType<typeof searchTerritorio>;
  filiere?: ReturnType<typeof searchFiliere>;
  categorie: Awaited<ReturnType<typeof getCategoriesList>>;
  meteo: Awaited<ReturnType<typeof getWeatherCastrovillari>>;
  farmacie: Awaited<ReturnType<typeof searchPharmacies>>;
}> {
  const vuoto = {
    negozi: [],
    prodotti: [],
    offerte: [],
    eventi: [],
    notizie: [],
    contenuti: [],
    conoscenza: [],
    categorie: [],
    meteo: null,
    farmacie: [],
  };
  const limit = params?.limit;

  switch (nome) {
    case "searchStores":
    case "searchProducts": {
      // Se l'LLM non riporta il soggetto nei follow-up ("sotto 500 euro") o
      // passa una query che è solo un vincolo di prezzo, usiamo la query
      // sostanziale della conversazione (es. "cerco una TV").
      const q = params?.termini?.length
        ? (params.termini.join(" ") || fallbackQuery)
        : eQuerySostanziale(params?.query ?? "") || fallbackQuery;
      if (!q) return vuoto;
      if (nome === "searchStores") {
        return {
          ...vuoto,
          negozi: await searchStores(q, { ...params, limit }),
        };
      }
      return {
        ...vuoto,
        prodotti: await searchProducts(q, {
          ...params,
          limit,
          termini: undefined,
        }),
      };
    }
    case "searchOffers":
      // Query vuota = TUTTE le offerte attive (es. "ci sono offerte?").
      return { ...vuoto, offerte: await searchOffers(params?.query?.trim() || undefined, limit) };
    case "searchEvents":
      // Query vuota = TUTTI gli eventi attivi del periodo richiesto (es. "cosa
      // c'è questo weekend?"): il periodo viene dalla richiesta sostanziale, non
      // da una keyword passata al modello.
      return {
        ...vuoto,
        eventi: await searchEvents(
          params?.query?.trim() || undefined,
          limit,
          undefined,
          rilevaPeriodoEventiPino(fallbackQuery)
        ),
      };
    case "searchNews":
      // Vuoto = ultime notizie pubblicate, non "nessuna notizia".
      return {
        ...vuoto,
        notizie: await searchNews(params?.query?.trim() || fallbackQuery, limit),
      };
    case "searchContent":
      return {
        ...vuoto,
        contenuti: await searchContent(params?.query?.trim() || fallbackQuery, limit),
      };
    case "searchFiliere":
      return {
        ...vuoto,
        filiere: searchFiliere(params?.query?.trim() || fallbackQuery, limit),
      };
    case "searchTerritorio":
      return {
        ...vuoto,
        territori: searchTerritorio(params?.query?.trim() || fallbackQuery, limit),
        filiere: searchFiliere(params?.query?.trim() || fallbackQuery, limit),
      };
    case "searchAll": {
      const q = eQuerySostanziale(params?.query ?? "") || fallbackQuery;
      if (!q) return vuoto;
      const tutto = await searchAll(q, { ...params, limit });
      return tutto;
    }
    case "getCategories":
      return { ...vuoto, categorie: await getCategoriesList() };
    case "searchConoscenza":
      return {
        ...vuoto,
        conoscenza: await cercaConoscenzaSito(params?.query?.trim() || fallbackQuery, limit),
      };
    case "searchGiftCategories": {
      // S5.1 — Un'unica invocazione tool per gruppo di categorie regalo. Le
      // ricerche per singola categoria sono query INTERNE al contratto dello
      // strumento: non sono invocazioni tool aggiuntive e non superano il
      // limite globale di 3. Il filtro di categoria resta attivo per ogni
      // risultato, così nessun prodotto fuori tema riempie il gruppo.
      const categorie = Array.isArray(params?.termini) ? params.termini : [];
      const limiteCategoria = Math.max(
        1,
        Math.min(Math.floor(Number(params?.limit ?? 3)) || 3, 5)
      );
      const trovati: ProdottoRicerca[] = [];
      for (const categoria of categorie) {
        const risultati = await searchProducts(categoria, {
          ...params,
          query: categoria,
          termini: undefined,
          limit: limiteCategoria,
        });
        for (const prodotto of risultati) {
          if (!prodottoCorrispondeCategoriaRegalo(prodotto, categoria)) continue;
          if (!trovati.some((esistente) => esistente.id === prodotto.id)) trovati.push(prodotto);
        }
      }
      return { ...vuoto, prodotti: trovati };
    }
    case "getWeather":
      return { ...vuoto, meteo: await getWeatherCastrovillari() };
    case "searchPharmacies": {
      const stato =
        params?.stato === "aperte" || params?.stato === "turno" || params?.stato === "tutte"
          ? params.stato
          : "turno";
      return { ...vuoto, farmacie: await searchPharmacies(stato, limit) };
    }
    default:
      return vuoto;
  }
}

// ─── M6-A: isolamento degli errori dei tool ─────────────────────────────────
//
// Il fallimento di un tool non deve interrompere la risposta: i risultati
// validi si conservano, le eccezioni restano isolate e la risposta distingue
// "riuscito con risultati", "riuscito senza risultati", "errore" e "timeout".
// M6-A lasciava `timeout` come stato previsto dal tipo; M6-B aggiunge la
// scadenza effettiva per invocazione, senza cambiare i lettori dell'esito.

export type RisultatoToolPino = {
  negozi: NegozioRicerca[];
  prodotti: ProdottoRicerca[];
  offerte: Awaited<ReturnType<typeof searchOffers>>;
  eventi: Awaited<ReturnType<typeof searchEvents>>;
  /** Opzionali per compatibilità con gli esiti storici e i test M6. */
  notizie?: Awaited<ReturnType<typeof searchNews>>;
  contenuti?: Awaited<ReturnType<typeof searchContent>>;
  /** Fonti editoriali indicizzate (searchConoscenza), opzionali. */
  conoscenza?: RisultatoConoscenza[];
  categorie: Awaited<ReturnType<typeof getCategoriesList>>;
  meteo: Awaited<ReturnType<typeof getWeatherCastrovillari>>;
  farmacie: Awaited<ReturnType<typeof searchPharmacies>>;
};

export type StatoEsitoInvocazionePino = "ok" | "vuoto" | "errore" | "timeout";

/**
 * Esito di una singola invocazione. Ogni esito trasporta la PROPRIA invocazione
 * originale (parametri compresi): il merge non deve mai ricorrere all'indice di
 * array paralleli per recuperare query o parametri.
 */
export type EsitoInvocazionePino =
  | {
      invocazione: ToolInvocation;
      stato: "ok" | "vuoto";
      durataMs: number;
      risultati: RisultatoToolPino;
      messaggio: null;
    }
  | {
      invocazione: ToolInvocation;
      stato: "errore" | "timeout";
      durataMs: number;
      risultati: null;
      messaggio: string;
    };

/** M6-A — Tutte le fonti hanno fallito: nessun catalogo vuoto dichiarabile. */
export function messaggioFontiNonDisponibiliPino(lingua: "it" | "en" = "it"): string {
  return lingua === "en"
    ? "I can't complete the search right now due to a temporary issue. Please try again shortly."
    : "In questo momento non riesco a completare la ricerca per un problema temporaneo. Riprova tra poco.";
}

/** M6-A — Errore parziale: nota breve, separata dai risultati conservati. */
export function notaFontiParzialiPino(lingua: "it" | "en" = "it"): string {
  return lingua === "en"
    ? "Some sources are temporarily unavailable."
    : "Alcune fonti non sono temporaneamente disponibili.";
}

/** Un risultato è "vuoto" quando nessun contenitore porta dati. */
export function risultatoToolVuotoPino(
  risultati: RisultatoToolPino | null | undefined
): boolean {
  if (!risultati) return true;
  return (
    (risultati.negozi?.length ?? 0) === 0 &&
    (risultati.prodotti?.length ?? 0) === 0 &&
    (risultati.offerte?.length ?? 0) === 0 &&
    (risultati.eventi?.length ?? 0) === 0 &&
    (risultati.notizie?.length ?? 0) === 0 &&
    (risultati.contenuti?.length ?? 0) === 0 &&
    (risultati.categorie?.length ?? 0) === 0 &&
    (risultati.farmacie?.length ?? 0) === 0 &&
    !risultati.meteo
  );
}

/** Messaggio tecnico INTERNO (log): mai esposto all'utente. */
function messaggioTecnicoErrorePino(errore: unknown): string {
  if (errore instanceof Error && errore.message) return errore.message;
  if (typeof errore === "string" && errore.trim()) return errore.trim();
  return "errore sconosciuto";
}

/** Predisposizione M6-A: nessun timer, ma un errore marcato resta un timeout. */
function erroreTimeoutPino(errore: unknown): boolean {
  if (!errore || typeof errore !== "object") return false;
  const oggetto = errore as { name?: unknown; code?: unknown; stato?: unknown };
  return (
    oggetto.name === "TimeoutError" ||
    oggetto.code === "TIMEOUT" ||
    oggetto.stato === "timeout"
  );
}

/**
 * M6-B — Scadenza reale di una singola invocazione. Il nome e il codice sono
 * quelli già riconosciuti da M6-A, quindi lo stato prodotto è "timeout".
 * Rappresenta un'attesa troppo lunga, non un guasto dei dati: nessun retry.
 */
export class ErroreTimeoutPino extends Error {
  readonly code = "TIMEOUT";
  readonly scadenzaMs: number;

  constructor(scadenzaMs: number) {
    super(`Timeout della fonte dopo ${scadenzaMs} ms.`);
    this.name = "TimeoutError";
    this.scadenzaMs = scadenzaMs;
  }
}

/**
 * M6-B — Limite per invocazione. Le chiamate PostgREST non hanno un timeout
 * proprio: senza questa scadenza un tool appeso teneva aperta la richiesta a
 * tempo indefinito. Il valore copre il timeout HTTP delle farmacie (8s).
 */
export const SCADENZA_INVOCAZIONE_PINO_MS = 20_000;

/**
 * M6-B — Attende la promessa entro la scadenza. Non annulla la promessa
 * originale (PostgREST non espone un AbortSignal qui): smette di attenderla e
 * la classifica come timeout. La promessa perdente ha già i gestori di
 * `Promise.race`, quindi non produce rifiuti non gestiti.
 */
export function conScadenzaPino<T>(
  promessa: Promise<T>,
  ms: number = SCADENZA_INVOCAZIONE_PINO_MS
): Promise<T> {
  const attesa = Number.isFinite(ms) && ms > 0 ? ms : SCADENZA_INVOCAZIONE_PINO_MS;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const scadenza = new Promise<never>((_, rifiuta) => {
    timer = setTimeout(() => {
      rifiuta(new ErroreTimeoutPino(attesa));
    }, attesa);
  });
  return Promise.race([promessa, scadenza]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

/**
 * M6-B1 — Esegue il fallback `searchAll` con la stessa scadenza dei tool.
 * Distingue timeout ed errore senza lanciare: il chiamante decide se i
 * risultati (eventualmente assenti) sono conservabili. Nessun retry: una sola
 * esecuzione, interrotta dall'attesa scaduta.
 */
export async function eseguiFallbackConScadenzaPino<T>(
  esegui: () => Promise<T>,
  scadenzaMs: number = SCADENZA_INVOCAZIONE_PINO_MS
): Promise<{ esito: T | null; errore: unknown }> {
  try {
    return { esito: await conScadenzaPino(esegui(), scadenzaMs), errore: null };
  } catch (errore) {
    console.warn(
      "[pino-fallback-scadenza]",
      JSON.stringify({
        timeout: errore instanceof ErroreTimeoutPino,
        messaggio: errore instanceof Error ? errore.message : "errore sconosciuto",
      })
    );
    return { esito: null, errore };
  }
}

/**
 * M6-A — Esegue le invocazioni isolate con `Promise.allSettled`: una rejection
 * non interrompe il gruppo e nessuna eccezione raggiunge il chiamante.
 * L'esecutore è iniettabile, così i test coprono i casi di errore senza DB.
 */
export async function eseguiInvocazioniPino(
  invocazioni: ToolInvocation[],
  esegui: (invocazione: ToolInvocation) => Promise<RisultatoToolPino>,
  opzioni: { scadenzaMs?: number } = {}
): Promise<EsitoInvocazionePino[]> {
  const elenco = Array.isArray(invocazioni) ? invocazioni : [];
  if (elenco.length === 0) return [];

  // M6-B — Ogni invocazione ha una scadenza effettiva: un tool appeso diventa
  // "timeout" (non "vuoto") e non trattiene i risultati degli altri.
  const scadenzaMs = opzioni?.scadenzaMs ?? SCADENZA_INVOCAZIONE_PINO_MS;

  const esiti = await Promise.allSettled(
    elenco.map(async (invocazione) => {
      const inizio = Date.now();
      try {
        const risultati = await conScadenzaPino(esegui(invocazione), scadenzaMs);
        return {
          invocazione,
          fallito: false as const,
          risultati,
          durataMs: Date.now() - inizio,
          errore: null,
        };
      } catch (errore) {
        return {
          invocazione,
          fallito: true as const,
          risultati: null,
          durataMs: Date.now() - inizio,
          errore,
        };
      }
    })
  );

  return esiti.map((esito, indice): EsitoInvocazionePino => {
    const invocazione = elenco[indice];
    if (esito.status === "fulfilled") {
      if (esito.value.fallito) {
        const errore = esito.value.errore;
        return {
          invocazione,
          stato: erroreTimeoutPino(errore) ? "timeout" : "errore",
          durataMs: esito.value.durataMs,
          risultati: null,
          messaggio: messaggioTecnicoErrorePino(errore),
        };
      }
      const risultati = esito.value.risultati;
      return {
        invocazione,
        stato: risultatoToolVuotoPino(risultati) ? "vuoto" : "ok",
        durataMs: esito.value.durataMs,
        risultati,
        messaggio: null,
      };
    }
    return {
      invocazione,
      stato: "errore",
      durataMs: 0,
      risultati: null,
      messaggio: messaggioTecnicoErrorePino(esito.reason),
    };
  });
}

export type RiepilogoEsitiInvocazioniPino = {
  /** Invocazioni effettivamente dispatchate. */
  tentate: number;
  /** Invocazioni completate senza eccezioni (con o senza risultati). */
  riuscite: number;
  /** Invocazioni riuscite ma senza dati. */
  vuote: number;
  /** Invocazioni terminate con eccezione. */
  fallite: number;
  /** Invocazioni scadute (stato previsto, non ancora prodotto in M6-A). */
  timeout: number;
  /** Invocazioni riuscite con almeno un risultato. */
  conRisultati: number;
  tutteFallite: boolean;
  erroreParziale: boolean;
};

/** M6-A — Tentate ≠ riuscite: il riepilogo separa i quattro stati. */
export function riepilogoEsitiInvocazioniPino(
  esiti: EsitoInvocazionePino[]
): RiepilogoEsitiInvocazioniPino {
  const elenco = Array.isArray(esiti) ? esiti : [];
  const riuscite = elenco.filter((e) => e.stato === "ok" || e.stato === "vuoto").length;
  const vuote = elenco.filter((e) => e.stato === "vuoto").length;
  const fallite = elenco.filter((e) => e.stato === "errore").length;
  const timeout = elenco.filter((e) => e.stato === "timeout").length;
  const conRisultati = elenco.filter((e) => e.stato === "ok").length;
  return {
    tentate: elenco.length,
    riuscite,
    vuote,
    fallite,
    timeout,
    conRisultati,
    tutteFallite: elenco.length > 0 && riuscite === 0,
    erroreParziale: riuscite > 0 && fallite + timeout > 0,
  };
}

/**
 * M6-A — Almeno una fonte è fallita e nessun risultato è disponibile: il
 * catalogo vuoto non è dimostrabile, quindi la risposta deve dichiarare
 * l'indisponibilità invece di dire "non ho trovato nulla".
 */
export function fontiInattendibiliSenzaRisultatiPino(
  riepilogo: RiepilogoEsitiInvocazioniPino,
  risultati: Pick<
    RisultatoToolPino,
    "negozi" | "prodotti" | "offerte" | "eventi" | "categorie" | "meteo" | "farmacie"
  > & { notizie?: unknown[]; contenuti?: unknown[] }
): boolean {
  if (!riepilogo || riepilogo.fallite + riepilogo.timeout === 0) return false;
  return (
    (risultati?.negozi?.length ?? 0) === 0 &&
    (risultati?.prodotti?.length ?? 0) === 0 &&
    (risultati?.offerte?.length ?? 0) === 0 &&
    (risultati?.eventi?.length ?? 0) === 0 &&
    (risultati?.notizie?.length ?? 0) === 0 &&
    (risultati?.contenuti?.length ?? 0) === 0 &&
    (risultati?.categorie?.length ?? 0) === 0 &&
    (risultati?.farmacie?.length ?? 0) === 0 &&
    !risultati?.meteo
  );
}

/**
 * M6-D1 — Il ramo deterministico del meteo sostituisce la risposta SOLO quando
 * nessun'altra fonte ha prodotto dati. Con dati validi di un'altra fonte i
 * risultati restano nella risposta normale, insieme alla nota sulle fonti
 * parziali: il meteo non deve cancellarli. Quando il meteo e' l'unico esito il
 * ramo resta (dati meteo se presenti, indisponibilita' dichiarata se assenti).
 */
export function meteoSostituisceRispostaPino(
  risultati: Pick<
    RisultatoToolPino,
    "negozi" | "prodotti" | "offerte" | "eventi" | "categorie" | "farmacie"
  > & { notizie?: unknown[]; contenuti?: unknown[] }
): boolean {
  return (
    (risultati?.negozi?.length ?? 0) === 0 &&
    (risultati?.prodotti?.length ?? 0) === 0 &&
    (risultati?.offerte?.length ?? 0) === 0 &&
    (risultati?.eventi?.length ?? 0) === 0 &&
    (risultati?.notizie?.length ?? 0) === 0 &&
    (risultati?.contenuti?.length ?? 0) === 0 &&
    (risultati?.categorie?.length ?? 0) === 0 &&
    (risultati?.farmacie?.length ?? 0) === 0
  );
}

export type RisultatiMergeInvocazioniPino = RisultatoToolPino;

/**
 * M6-A — Merge degli esiti con risultati, con deduplica per id. Il filtro del
 * fan-out regalo usa i parametri TRASPORTATI dall'esito, non un indice.
 */
export function mergeEsitiInvocazioniPino(
  esiti: EsitoInvocazionePino[],
  opzioni: { regaloGenerico?: boolean } = {}
): RisultatiMergeInvocazioniPino {
  let negozi: NegozioRicerca[] = [];
  let prodotti: ProdottoRicerca[] = [];
  let offerte: RisultatoToolPino["offerte"] = [];
  let eventi: RisultatoToolPino["eventi"] = [];
  let notizie: NonNullable<RisultatoToolPino["notizie"]> = [];
  let contenuti: NonNullable<RisultatoToolPino["contenuti"]> = [];
  let categorie: RisultatoToolPino["categorie"] = [];
  let meteo: RisultatoToolPino["meteo"] = null;
  let farmacie: RisultatoToolPino["farmacie"] = [];
  let conoscenza: RisultatoConoscenza[] = [];
  for (const esito of Array.isArray(esiti) ? esiti : []) {
    if (esito.stato !== "ok" && esito.stato !== "vuoto") continue;
    const r = esito.risultati;
    if (!r) continue;
    const categoriaRegalo = opzioni.regaloGenerico
      ? String(esito.invocazione?.params?.query ?? "")
      : "";
    for (const n of r.negozi ?? []) if (!negozi.some((e) => e.id === n.id)) negozi = [...negozi, n];
    for (const p of r.prodotti ?? []) {
      // Nel fan-out regalo accettiamo solo prodotti che corrispondono alla
      // categoria specifica interrogata: nessun fallback su articoli casuali.
      if (categoriaRegalo && !prodottoCorrispondeCategoriaRegalo(p, categoriaRegalo)) continue;
      if (!prodotti.some((e) => e.id === p.id)) prodotti = [...prodotti, p];
    }
    for (const o of r.offerte ?? []) if (!offerte.some((e) => e.id === o.id)) offerte = [...offerte, o];
    for (const e of r.eventi ?? []) if (!eventi.some((x) => x.id === e.id)) eventi = [...eventi, e];
    for (const n of r.notizie ?? []) if (!notizie.some((x) => x.id === n.id)) notizie = [...notizie, n];
    for (const c of r.contenuti ?? []) if (!contenuti.some((x) => x.id === c.id)) contenuti = [...contenuti, c];
    for (const c of r.categorie ?? []) if (!categorie.some((x) => x.nome === c.nome)) categorie = [...categorie, c];
    if (r.meteo && !meteo) meteo = r.meteo;
    for (const f of r.farmacie ?? []) if (!farmacie.some((x) => x.id === f.id && x.nome === f.nome)) farmacie = [...farmacie, f];
    for (const k of r.conoscenza ?? []) if (!conoscenza.some((x) => x.chiave === k.chiave)) conoscenza = [...conoscenza, k];
  }
  return { negozi, prodotti, offerte, eventi, notizie, contenuti, categorie, meteo, farmacie, conoscenza };
}

/**
 * Unico punto che rende vincolanti i limiti espliciti su ogni invocazione di
 * catalogo. Il flag `prezzoRigido` è interno: viene sempre rimosso dal valore
 * eventualmente fornito dal modello e ripristinato solo dai limiti del planner.
 */
export function applicaBudgetVincolantePino(
  invocazioni: ToolInvocation[],
  limiti: { minPrice: number | null; maxPrice: number | null } | null
): ToolInvocation[] {
  const cataloghi = new Set(["searchProducts", "searchAll", "searchGiftCategories"]);
  return (Array.isArray(invocazioni) ? invocazioni : []).map((invocazione) => {
    const params: ToolParams = { ...(invocazione.params ?? {}) };
    // Il flag è interno: viene rimosso da OGNI invocazione, anche da strumenti
    // che non lo ammettono, così un output del modello non può propagarlo.
    delete params.prezzoRigido;
    if (!cataloghi.has(String(invocazione?.tool ?? ""))) return { ...invocazione, params };
    if (!limiti) return { ...invocazione, params };
    // I limiti deterministici sostituiscono quelli del modello: il modello non
    // può disattivare né allargare/stringere il vincolo.
    if (limiti.minPrice != null) params.minPrice = limiti.minPrice;
    else delete params.minPrice;
    if (limiti.maxPrice != null) params.maxPrice = limiti.maxPrice;
    else delete params.maxPrice;
    params.prezzoRigido = true;
    return { ...invocazione, params };
  });
}

/**
 * Vincoli del piano semantico da conservare nel fallback di ricerca completa.
 * Il fallback non deve diventare un percorso alternativo che aggira i filtri
 * della ricerca principale: esclusioni, budget, città e orari restano attivi.
 * Solo i valori realmente presenti vengono passati (nessuna proprietà inventata).
 */
export function parametriFallbackPiano(
  semantica?: PinoSemanticPlan,
  comprensione?: PinoUnderstanding,
  domanda?: string
): ToolParams {
  const params: ToolParams = {};
  // Budget esplicito: precedenza esclusiva piano → comprensione, poi vincolante.
  // Il vincolo è esplicito solo nel percorso reale dell'orchestratore, dove il
  // contratto di comprensione accompagna il piano; senza di esso i limiti
  // restano la preferenza indicativa già esistente (D-1).
  const limiti = limitiVincolantiPino(semantica, comprensione);
  if (limiti) {
    if (limiti.maxPrice != null) params.maxPrice = limiti.maxPrice;
    if (limiti.minPrice != null) params.minPrice = limiti.minPrice;
    // Il vincolo rigido esiste solo nel percorso reale, dove il contratto di
    // comprensione accompagna il piano; senza di esso resta la preferenza D-1.
    if (comprensione) params.prezzoRigido = true;
  }
  if (semantica) {
    if (semantica.exclusions?.length) params.esclusioni = semantica.exclusions;
    if (semantica.city) params.citta = semantica.city;
    if (semantica.openNow) params.apertiOra = true;
  }
  // S4.1: se il piano non è disponibile (planner spento o fallito) i vincoli
  // riconosciuti dal contratto restano attivi anche nel fallback: nessuna
  // ricerca "pulita" che reintroduca esclusioni o budget già riconosciuti.
  // Gli importi passano dalla stessa validazione di `fondiVincoliPino`, così
  // nessun prezzo pari a zero o non numerico diventa un vincolo.
  if (comprensione) {
    const daComprensione = fondiVincoliPino(undefined, comprensione);
    if (!params.esclusioni?.length && daComprensione.esclusioni.length > 0) {
      params.esclusioni = daComprensione.esclusioni;
    }
    // S4.3: colore e materiale restano attivi anche nel fallback.
    const attributi = attributiProdottiPino(comprensione, domanda);
    if (attributi) {
      if (attributi.colori?.length) params.colori = attributi.colori;
      if (attributi.materiali?.length) params.materiali = attributi.materiali;
    }
  }
  return params;
}

/**
 * S4.3 — Attributi dei prodotti che Pino trasferisce ai tool.
 *
 * Solo colore e materiale diventano filtri in questa fase (D-4); destinatario,
 * taglia, genere e provenienza restano nel contratto senza diventare vincoli.
 * Restituisce `null` quando non c'è nulla da applicare, così le richieste senza
 * attributi non ricevono parametri aggiuntivi.
 */
const RE_ATTRIBUTO_NEGATO =
  /\b(?:non|senza|not|without|no)\s+(?:in\s+|di\s+|il\s+|lo\s+|la\s+|the\s+)?([a-z\u00e0-\u00ff]+)/gi;

export function attributiProdottiPino(
  comprensione?: PinoUnderstanding,
  domanda?: string
): AttributiProdottoPino | null {
  // Un attributo negato dall'utente ("non in tessuto") è un'esclusione, non un
  // requisito: senza questa sottrazione il filtro accetterebbe proprio il
  // materiale che la richiesta rifiuta. Fonti: esclusioni del piano e
  // negazioni esplicite nella richiesta stessa.
  //
  // S6.1: il confronto passa dalla forma canonica del vocabolario
  // ("nere" → "nero", "leather" → "pelle"). Con il confronto alla lettera
  // "scarpe non nere" lasciava "nero" tra i requisiti positivi, perché
  // l'esclusione arrivava nella forma flessa usata dall'utente.
  const esclusi = new Set<string>();
  const aggiungiEsclusione = (voce: unknown) => {
    const testo = String(voce ?? "").trim().toLowerCase();
    if (!testo) return;
    esclusi.add(testo);
    const canonico = attributoCanonicoPino(testo);
    if (canonico) esclusi.add(canonico);
  };
  for (const voce of comprensione?.esclusioni ?? []) aggiungiEsclusione(voce);
  if (domanda) {
    for (const occorrenza of domanda.matchAll(RE_ATTRIBUTO_NEGATO)) {
      aggiungiEsclusione(occorrenza[1]);
    }
  }
  const colori = (comprensione?.attributi.colori ?? []).filter((voce) => !esclusi.has(voce));
  const materiali = (comprensione?.attributi.materiali ?? []).filter(
    (voce) => !esclusi.has(voce)
  );
  const attributi: AttributiProdottoPino = {};
  if (colori.length > 0) attributi.colori = colori;
  if (materiali.length > 0) attributi.materiali = materiali;
  return attributi.colori || attributi.materiali ? attributi : null;
}

/**
 * Trasferisce gli attributi alle invocazioni che leggono il catalogo prodotti,
 * qualunque sia la loro origine (piano locale, LLM, fan-out dei regali).
 * Gli altri strumenti restano invariati.
 */
export function applicaAttributiProdottiPino(
  invocazioni: ToolInvocation[],
  comprensione?: PinoUnderstanding,
  domanda?: string
): ToolInvocation[] {
  const attributi = attributiProdottiPino(comprensione, domanda);
  if (!attributi) return invocazioni;
  return invocazioni.map((invocazione) =>
    invocazione.tool === "searchProducts" ||
    invocazione.tool === "searchAll" ||
    invocazione.tool === "searchGiftCategories"
      ? { ...invocazione, params: { ...(invocazione.params ?? {}), ...attributi } }
      : invocazione
  );
}

// ─── S4.5: richieste di servizio, ricerca e risposta ────────────────────────

/** Negozio con i servizi trovati da `searchStores` (proprietà extra del tool). */
type NegozioConServiziPino = NegozioRicerca & {
  serviziTrovati?: ServizioAttivoPino[];
  /** Servizi richiesti dichiarati dall'attività, ma senza record strutturato. */
  serviziNonDichiarati?: string[];
};

/**
 * Quando la richiesta è di un servizio, il catalogo da interrogare è quello
 * delle attività: le invocazioni di prodotti vengono sostituite (nessun
 * prodotto casuale, nessun negozio fuori tema) da una sola `searchStores` con
 * il servizio riconosciuto. Il soggetto attività, se c'è, resta la query.
 */
/**
 * Risposta deterministica per «che varianti ha questo prodotto?». Elenca solo
 * le varianti attive pubblicate; se il prodotto è una scheda singola, lo dice
 * esplicitamente invece di lasciare la domanda senza risposta.
 */
export function rispostaVariantiProdottoPino(
  prodotti: ProdottoConVariantiPino[],
  soggetto: string,
  lingua: "it" | "en" = "it"
): string {
  const inglese = lingua === "en";
  const righe: string[] = [];
  for (const prodotto of (prodotti ?? []).slice(0, 5)) {
    const varianti = (prodotto.varianti ?? []).filter((variante) => variante.attivo !== false);
    if (varianti.length === 0) {
      righe.push(
        `- **${prodotto.nome}** — ${inglese ? "no active variants published in the Radici Calabria catalogue" : "nessuna variante attiva pubblicata nel catalogo Radici Calabria"}`
      );
      continue;
    }
    const dettagli = varianti.slice(0, 10).map((variante) => {
      const attributi = Object.values(variante.attributi ?? {})
        .map((valore) => String(valore).trim())
        .filter(Boolean)
        .join(" / ");
      const nome = String(variante.nome ?? "").trim() || attributi || (inglese ? "variant" : "variante");
      const prezzo =
        variante.prezzo != null && Number.isFinite(Number(variante.prezzo))
          ? ` — €${Number(variante.prezzo)}`
          : "";
      return `${nome}${prezzo}`;
    });
    righe.push(
      `- **${prodotto.nome}** — ${inglese ? "variants" : "varianti"}: ${dettagli.join("; ")}`
    );
  }
  if (righe.length === 0) {
    return inglese
      ? `I couldn't find a published product for "${soggetto}" in the Radici Calabria catalogue.`
      : `Non trovo un prodotto pubblicato per «${soggetto}» nel catalogo Radici Calabria.`;
  }
  const apertura = inglese
    ? "I checked the variants published in the Radici Calabria catalogue."
    : "Ho controllato le varianti pubblicate nel catalogo Radici Calabria.";
  return `${apertura}\n\n${righe.join("\n")}`;
}

/**
 * Risposta deterministica per «quali servizi offre questa attività?»: elenca
 * solo i servizi pubblicati dal negozio, con prezzo/durata quando presenti.
 * Se un'attività non pubblica servizi, lo dichiara senza inventarne.
 */
export function rispostaServiziAttivitaPino(
  negozi: NegozioRicerca[],
  lingua: "it" | "en" = "it"
): string {
  const inglese = lingua === "en";
  const righe: string[] = [];
  for (const negozio of (negozi ?? []).slice(0, 8)) {
    const nome = String(negozio?.nome ?? "").trim();
    if (!nome) continue;
    const servizi = ((negozio as NegozioConServiziPino).serviziTrovati ?? []).filter(
      (voce) => voce && String(voce.nome ?? "").trim()
    );
    if (servizi.length === 0) {
      righe.push(
        `- **${nome}** — ${inglese ? "no services published in the Radici Calabria catalogue" : "nessun servizio pubblicato nel catalogo Radici Calabria"}`
      );
      continue;
    }
    const dettagli = servizi.map((voce) => {
      const prezzo = formattaPrezzoServizioPino(voce.prezzo);
      const durata =
        voce.durataMin != null && Number.isFinite(Number(voce.durataMin)) && Number(voce.durataMin) > 0
          ? (inglese ? `about ${Number(voce.durataMin)} minutes` : `circa ${Number(voce.durataMin)} minuti`)
          : null;
      return `${String(voce.nome).trim()}: ${[
        prezzo ?? (inglese ? "price not stated" : "prezzo non indicato"),
        durata ?? (inglese ? "duration not stated" : "durata non indicata"),
      ].join(" · ")}`;
    });
    righe.push(`- **${nome}** — ${dettagli.join("; ")}`);
  }
  if (righe.length === 0) {
    return inglese
      ? "I couldn't find that business in the Radici Calabria catalogue, so I can't list its published services."
      : "Non trovo quell'attività nel catalogo Radici Calabria, quindi non posso elencare i servizi pubblicati.";
  }
  const apertura = inglese
    ? `I found the services published for ${righe.length === 1 ? "this business" : "these businesses"}.`
    : `Ho trovato i servizi pubblicati ${righe.length === 1 ? "per questa attività" : "per queste attività"}.`;
  return `${apertura}\n\n${righe.join("\n")}`;
}

export function invocazioniConServizioPino(
  invocazioni: ToolInvocation[],
  richiesta: RichiestaServizioPino | null,
  vincoli: { esclusioni?: string[]; citta?: string | null } = {}
): ToolInvocation[] {
  if (!richiesta) return invocazioni;
  const params: ToolParams = {
    servizio: richiesta.servizio,
    limit: 8,
  };
  if (richiesta.attivita) params.query = richiesta.attivita;
  if (vincoli.esclusioni?.length) params.esclusioni = vincoli.esclusioni;
  if (vincoli.citta) params.citta = vincoli.citta;
  return [{ tool: "searchStores", params }];
}

function formattaPrezzoServizioPino(prezzo: number | null | undefined): string | null {
  if (prezzo == null) return null;
  const numero = Number(prezzo);
  if (!Number.isFinite(numero) || numero <= 0) return null;
  return `€${numero}`;
}

/**
 * Risposta deterministica per le richieste di servizio: usa SOLO i servizi
 * restituiti dal tool. Prezzo e durata mancanti sono dichiarati come tali e
 * mai attribuiti al negozio o a un altro servizio.
 */
export function rispostaServizioPino(
  negozi: NegozioRicerca[],
  servizio: string,
  lingua: "it" | "en" = "it"
): string {
  const inglese = lingua === "en";
  // S6.1/P2: una richiesta può chiedere più servizi ("taglio e barba"). Ogni
  // servizio resta un'unità distinta: la risposta non somma prezzi, non
  // attribuisce la durata di uno all'altro e dichiara separatamente ciò che
  // l'attività non dettaglia.
  const richiesti = serviziRichiestiPino(servizio);
  const righe: string[] = [];
  for (const negozio of (negozi ?? []).slice(0, 8)) {
    const nome = String(negozio?.nome ?? "").trim();
    if (!nome) continue;
    const trovati = ((negozio as NegozioConServiziPino).serviziTrovati ?? []).filter(
      (voce) => voce && String(voce.nome ?? "").trim()
    );
    const dettagli = trovati.map((voce) => {
      const prezzo = formattaPrezzoServizioPino(voce.prezzo);
      const durata =
        voce.durataMin != null && Number.isFinite(Number(voce.durataMin)) && Number(voce.durataMin) > 0
          ? (inglese ? `about ${Number(voce.durataMin)} minutes` : `circa ${Number(voce.durataMin)} minuti`)
          : null;
      const parti = [
        prezzo ?? (inglese ? "price not stated" : "prezzo non indicato"),
        durata ?? (inglese ? "duration not stated" : "durata non indicata"),
      ];
      return `${String(voce.nome).trim()}: ${parti.join(" · ")}`;
    });
    // Solo per i servizi richiesti che l'attività non dettaglia: nessun prezzo
    // o durata inventati, e nessuna riga aggiunta quando l'attività non mostra
    // alcun servizio (in quel caso resta la formula "offre …").
    if (dettagli.length > 0) {
      for (const mancante of (negozio as NegozioConServiziPino).serviziNonDichiarati ?? []) {
        const etichetta = String(mancante ?? "").trim();
        if (!etichetta) continue;
        dettagli.push(
          `${etichetta}: ${inglese ? "price and duration not stated" : "prezzo e durata non indicati"}`
        );
      }
    }
    const descrizione = dettagli.length
      ? dettagli.join("; ")
      : (inglese ? `lists ${servizio}` : `offre ${servizio}`);
    righe.push(`- **${nome}** — ${descrizione}`);
  }

  if (righe.length === 0) return messaggioServizioNonTrovatoPino(servizio, lingua);
  const pluraleServizi = richiesti.length > 1;
  const apertura = inglese
    ? `I found ${righe.length} ${righe.length === 1 ? "business" : "businesses"} in the Radici Calabria catalogue that ${pluraleServizi ? "list the requested services" : "list this service"}.`
    : `Ho trovato ${righe.length} attività nel catalogo Radici Calabria che ${pluraleServizi ? "dichiarano i servizi richiesti" : "dichiara questo servizio"}.`;
  return `${apertura}\n\n${righe.join("\n")}`;
}

/**
 * Nessuna attività con il servizio richiesto: Pino parla di catalogo, non
 * dell'assenza del servizio in città, e non propone alternative casuali.
 */
export function messaggioServizioNonTrovatoPino(
  servizio: string,
  lingua: "it" | "en" = "it"
): string {
  return lingua === "en"
    ? `I couldn't find any business in the Radici Calabria catalogue that lists "${servizio}". I can try a different area or a similar service.`
    : `Nel catalogo Radici Calabria non ho trovato attività che dichiarino "${servizio}". Posso cercare un servizio simile, provare un'altra zona del territorio oppure mostrarti le categorie attive e i negozi più vicini.`;
}

/**
 * Nota onesta sugli attributi: dichiara solo ciò che il catalogo permette di
 * verificare. Se il filtro ha azzerato i risultati, Pino parla di catalogo
 * Radici Calabria e non afferma che il prodotto non esista in città; se alcuni
 * risultati non dichiarano il dato, non lo presenta come confermato.
 */
export function notaAttributiProdottiPino(
  esito: EsitoAttributiProdottiPino,
  comprensione?: PinoUnderstanding,
  lingua: "it" | "en" = "it",
  domanda?: string
): string | null {
  const attributi = attributiProdottiPino(comprensione, domanda);
  if (!attributi) return null;
  const elenco = [...(attributi.colori ?? []), ...(attributi.materiali ?? [])].join(", ");

  if (esito.prodotti.length === 0 && esito.esclusi > 0) {
    return lingua === "en"
      ? `I found no products in the Radici Calabria catalogue matching ${elenco}. I can relax that filter or look for a similar item.`
      : `Nel catalogo Radici Calabria non ho trovato prodotti compatibili con ${elenco}. Posso allargare la ricerca o cercare un prodotto simile.`;
  }

  const mancantiIt: string[] = [];
  const mancantiEn: string[] = [];
  if ((attributi.colori?.length ?? 0) > 0 && esito.senzaColore > 0) {
    mancantiIt.push("il colore");
    mancantiEn.push("the colour");
  }
  if ((attributi.materiali?.length ?? 0) > 0 && esito.senzaMateriale > 0) {
    mancantiIt.push("il materiale");
    mancantiEn.push("the material");
  }
  if (mancantiIt.length === 0) return null;
  return lingua === "en"
    ? `Some results do not state ${mancantiEn.join(" or ")} in the Radici Calabria catalogue, so I can't confirm it.`
    : `Per alcuni risultati il catalogo Radici Calabria non indica ${mancantiIt.join(" e ")}: non posso confermarlo.`;
}

// Ultima query "sostanziale" dell'utente: se il messaggio corrente è solo un
// vincolo/follow-up ("sotto 500 euro", "e sotto i 300?", "più economico"),
// usa la richiesta precedente come soggetto della ricerca.
const RE_VINCOLO = /^(e\s+)?(budget(?:\s+di)?|sotto|sopra|massimo|minimo|meno di|più di|piu di|più economico|piu economico|che altro|più caro|piu caro|oltre|fino a|tra|under|below|up to|over|above|less than|more than|cheaper|more expensive|what else|only open|open now)\b/i;

// Intenzione salute → farmacia: usata anche nella risposta deterministica.
const REQUIRES_PHARMACY_REASON =
  /\bfebbre\b|\btemperatura alta\b|\bmal di gola\b|\braffreddore\b|\binfluenza\b|\btosse\b|\bfever\b|\bsore throat\b|\bcold\b|\bflu\b|\bcough\b/i;

// Una richiesta di consiglio su un farmaco non è una ricerca di farmacia:
// Pino può indicare dove rivolgersi, ma non può prescrivere né suggerire dosi.
const RE_CONSIGLIO_FARMACO =
  /\b(?:che|quale)\s+(?:farmaco|medicinale)\b|\bcosa\s+(?:prendo|devo\s+prendere)\b|\bposso\s+prendere\b|\bconsigli\w*\s+(?:un\s+)?(?:farmaco|medicinale)\b|\b(?:dosaggio|dose|mg)\b|\bibuprofene\b|\bparacetamolo\b|\btachipirina\b|\bantibiotic\w*\b/i;

export function richiestaConsiglioFarmacoPino(query: string): boolean {
  return RE_CONSIGLIO_FARMACO.test(String(query ?? ""));
}

function eQuerySostanziale(q: string): string | null {
  const t = q.trim();
  if (!t || t.length <= 3) return null;
  if (RE_VINCOLO.test(t)) return null;
  const parole = t.split(/\s+/);
  const soloVincoli = parole.every((p) =>
    /^(e|and|under|below|up|to|over|above|less|than|more|sotto|sopra|massimo|minimo|minore|fino|oltre|più|piu|di|a|da|tra|euro|euros|dollars|dollar|€|\$|\d+)$/i.test(p)
  );
  if (soloVincoli) return null;
  return t;
}

/**
 * Vero se la categoria delle vetrine trovate corregge un refuso della domanda:
 * "paneficio" → "Panificio". Serve solo a scegliere un'apertura coerente, non
 * a modificare la ricerca.
 */
function negoziTrovatiPerCategoriaPino(
  negozi: NegozioRicerca[],
  domanda: string
): boolean {
  if (negozi.length === 0) return false;
  const token = normalizza(domanda)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 6);
  if (token.length === 0) return false;
  const vocabolario = new Map<string, string>();
  for (const negozio of negozi) {
    const categoria = normalizza(negozio.categoria ?? "");
    if (categoria) vocabolario.set(categoria, categoria);
  }
  if (vocabolario.size === 0) return false;
  return token.some((t) => correggiTokenCatalogo(t, vocabolario) !== null);
}

/**
 * Refuso su una parola singola che è un'attività del catalogo: «paneficio» →
 * «panificio». La correzione è deterministica, così la richiesta non paga il
 * planner (oltre 7 s) per una parola che il lessico sa già correggere.
 */
function attivitaDaRefusoPino(
  domanda: string
): { termine: string; intent: PinoIntent } | null {
  const token = normalizza(domanda).trim();
  if (!/^[a-z]+$/.test(token) || token.length < 5) return null;
  const vocabolario = new Map<string, string>(
    ATTIVITA_CATALOGO_PINO.map((voce) => [voce.termine, voce.termine] as [string, string])
  );
  const corretto = correggiTokenCatalogo(token, vocabolario);
  if (!corretto) return null;
  const voce = ATTIVITA_CATALOGO_PINO.find((v) => v.termine === corretto);
  return voce ? { termine: voce.termine, intent: voce.intent } : null;
}

function ultimaQuerySostanziale(storico: MessaggioAssistente[]): string {
  const utenti = storico.filter((m) => m.role === "user").map((m) => m.content);
  const ultima = utenti[utenti.length - 1] ?? "";
  if (utenti.length >= 2) {
    const precedente = utenti[utenti.length - 2];
    if (!eQuerySostanziale(ultima)) return precedente;
  }
  return ultima;
}

export function nomiGiaMostrati(storico: MessaggioAssistente[]): string[] {
  const nomi = new Set<string>();
  for (const messaggio of storico.filter((m) => m.role === "assistant")) {
    const testo = messaggio.content ?? "";
    const regex = /^-\s+\*\*([^*]+)\*\*/gim;
    for (const match of testo.matchAll(regex)) {
      const nome = (match[1] ?? "").trim();
      if (nome) nomi.add(nome.toLowerCase());
    }
  }
  return Array.from(nomi);
}

// Guardie deterministiche per le intenzioni CHIARE: garantiscono che "ci sono
// offerte?", "cosa c'è questo weekend?", "voglio mangiare", "va bene" e
// "che cos'è Radici Calabria?" scelgano SEMPRE il tool/risposta giusti, senza
// affidarsi alla disciplina del modello. Per tutto il resto decide l'LLM.
/**
 * S6.2 — Richiesta breve di prodotto con un'esclusione esplicita.
 *
 * "borsa without leather" non ha formule introduttive: la confidenza lessicale
 * resta bassa e il planner locale non produce un piano affidabile. La
 * comprensione ha però già soggetto di catalogo ed esclusione, quindi il
 * percorso ordinario dei prodotti è determinabile senza LLM: una sola
 * invocazione `searchProducts`, con esclusioni canoniche ("leather" → "pelle").
 *
 * Restituisce `null` quando il caso non ricorre, così il comportamento delle
 * altre richieste resta invariato.
 */
export function pianoProdottoEsclusionePino(
  analisi: PinoIntentAnalysis,
  semantica?: PinoSemanticPlan,
  richiesta?: string
): ToolInvocation[] | null {
  if (analisi.confidence !== "bassa") return null;
  if (analisi.intent === "generic" || analisi.intent === "service") return null;
  // Luoghi e attrazioni non sono prodotti: il loro percorso deterministico
  // (cinema, guida Attrazioni) resta prioritario anche con un'esclusione.
  if (richiesta && (richiestaGuidaAttrazioniPino(richiesta) || richiestaCinemaPino(richiesta))) {
    return null;
  }
  // Piano con esclusioni già riconosciute oppure piano locale deterministico
  // (stesso fallback usato dal planner quando Groq non è disponibile).
  const piano =
    semantica && semantica.exclusions.length > 0
      ? semantica
      : richiesta?.trim()
        ? fallbackPlan(richiesta, analisi)
        : null;
  if (!piano) return null;
  // Le richieste di attività restano sul loro percorso (servizi/negozi).
  if (piano.surface === "stores" || piano.surface === "none") return null;
  const query = piano.query.trim();
  if (!query) return null;
  const esclusioni = Array.from(
    new Set(
      piano.exclusions
        .map((voce) => attributoCanonicoPino(voce) ?? String(voce ?? "").trim().toLowerCase())
        .filter(Boolean)
    )
  );
  if (esclusioni.length === 0) return null;
  return [
    {
      tool: "searchProducts",
      params: { query, limit: 8, esclusioni },
    },
  ];
}

function pianoPredefinito(
  storico: MessaggioAssistente[],
  analisi: PinoIntentAnalysis,
  semantica?: PinoSemanticPlan,
  richiestaContestuale?: string
): { directReply: string | null; tools: ToolInvocation[]; followUp?: FollowUp } | null {
  const utenti = storico.filter((m) => m.role === "user").map((m) => m.content);
  const ultimo = (utenti[utenti.length - 1] ?? "").trim().toLowerCase();
  const inglese = rilevaLinguaConversazionePino(storico) === "en";
  if (!ultimo) return null;

  const RE_PIATTAFORMA =
    /che cos'è radici calabria|che cos'e radici calabria|che cos'è radici|cos'è radici calabria|come funziona|cos'è il sito|what is radici calabria|what is radici|how does radici calabria work|what is this site/;

  // Meteo e farmacie: riconoscimento UNICO e condiviso con il router della
  // barra di ricerca (lib/assistente/local-intents.ts), che normalizza accenti
  // e apostrofi. Con regex locali non normalizzate "com'è il tempo" scivolava
  // al planner LLM e la risposta elencava prodotti di catalogo assurdi.
  const pianoLocale = pianoIntentoLocale(utenti[utenti.length - 1] ?? "");

  if (pianoLocale?.tool === "getWeather") {
    // Il tool restituisce il meteo verificato di Castrovillari e basta. Se
    // l'utente chiede un'altra città, rispondere con quei dati sarebbe
    // fuorviante: si dichiara il limite, senza inventare una previsione.
    const cittaNonCoperta = cittaMeteoNonCopertaPino(utenti[utenti.length - 1] ?? "");
    if (cittaNonCoperta) {
      const etichetta =
        cittaNonCoperta.charAt(0).toLocaleUpperCase("it-IT") + cittaNonCoperta.slice(1);
      return {
        directReply: inglese
          ? `The verified weather service covers Castrovillari only: I don't have reliable data for ${etichetta}, and I won't make up a forecast. I can show you Castrovillari's weather if that helps.`
          : `Il meteo verificato di Radici Calabria copre solo Castrovillari: per ${etichetta} non ho dati affidabili e non voglio inventare una previsione. Se ti serve, posso darti il meteo di Castrovillari.`,
        tools: [],
      };
    }
    return {
      directReply: null,
      tools: [{ tool: "getWeather", params: {} }],
    };
  }

  if (pianoLocale?.tool === "searchPharmacies") {
    // stato già deciso dal riconoscimento condiviso: "aperte" = solo farmacie
    // con stato realmente aperto, "turno" = solo con turno realmente
    // valorizzato (e per i sintomi). Mai una farmacia presunta.
    return {
      directReply: null,
      tools: [
        {
          tool: "searchPharmacies",
          params: { stato: pianoLocale.stato, limit: 8 },
        },
      ],
    };
  }

  const RE_CHIACCHIERA =
    /^(va bene|ok|okay|perfetto|grazie|grazie mille|ciao|buongiorno|buonasera|hi|hello|hey|thanks|thank you|perfect|good|great|goodbye|bye|see you|good morning|good evening|good afternoon|sure)$/;

  const rispostaIdentita = rispostaIdentitaPino(utenti[utenti.length - 1] ?? "");
  if (rispostaIdentita) {
    return { directReply: rispostaIdentita, tools: [] };
  }

  // "vicino a me" è un limite di posizione, non una richiesta di eventi: va
  // riconosciuto prima di RE_EVENTI ("cosa c'è vicino a me?" non è weekend).
  if (/\bvicino a (?:me|te)\b/.test(ultimo) && nomiGiaMostrati(storico).length === 0) {
    return {
      directReply: inglese
        ? "I don't know your location, so I can't calculate distances (the browser doesn't send geolocation to Radici Calabria). Tell me the area or street and I'll filter by that."
        : "Non conosco la tua posizione, quindi non posso calcolare le distanze (a Radici Calabria non arriva la geolocalizzazione dal browser). Dimmi la zona o la via e filtro di conseguenza.",
      tools: [],
    };
  }

  // Servizi di un'attività nominata: «quali servizi offre il Panificio Zini?».
  // Deve precedere il ramo generico "panificio", altrimenti la risposta
  // elencherebbe le attività senza mostrare i servizi richiesti.
  if (rilevaRichiestaServiziAttivitaPino(ultimo)) {
    const soggettoServizi = estraiSoggettoServiziAttivitaPino(ultimo);
    if (soggettoServizi) {
      return {
        directReply: null,
        tools: [
          {
            tool: "searchStores",
            params: { query: soggettoServizi, serviziTutti: true, limit: 6 },
          },
        ],
      };
    }
  }

  // Offerte ed eventi hanno la precedenza sulle categorie di attività: «offerte
  // del Panificio Zini» non è una ricerca di panifici. La query residua filtra
  // per prodotto/negozio, mentre una richiesta generica resta senza query e
  // restituisce tutte le offerte/eventi attivi.
  if (RE_OFFERTE_PINO.test(ultimo)) {
    const queryOfferte = queryOfferteEventiPino(ultimo, "offerte");
    return {
      directReply: null,
      tools: [
        {
          tool: "searchOffers",
          params: queryOfferte ? { query: queryOfferte } : {},
        },
      ],
    };
  }
  if (RE_EVENTI_PINO.test(ultimo)) {
    const queryEventi = queryOfferteEventiPino(ultimo, "eventi");
    return {
      directReply: null,
      tools: [
        {
          tool: "searchEvents",
          params: queryEventi ? { query: queryEventi } : {},
        },
      ],
    };
  }

  // "Dove si mangia bene?" è una richiesta di ristorazione, non un prodotto:
  // senza questa guardia il correttore poteva leggere "mangia" come "maglia"
  // e il planner finiva su un negozio di salute. La vetrina resta quella delle
  // attività, con il termine gastronomico reale.
  if (richiestaRistorazionePino(ultimo)) {
    return {
      directReply: null,
      tools: [{ tool: "searchStores", params: { query: "ristorante", limit: 8 } }],
    };
  }

  // Attività nominata con un termine del lessico ("panificio", "bar",
  // "gelateria"): il piano deterministico sa già cosa cercare. Senza questo
  // ramo la richiesta arrivava al planner LLM, che costava 4-6 s per
  // restituire comunque zero risultati sui termini assenti dal catalogo.
  const attivitaRichiesta = ATTIVITA_CATALOGO_PINO.find(
    (voce) => voce.termine !== "negozio" && voce.pattern.test(normalizza(ultimo))
  );
  if (attivitaRichiesta) {
    return {
      directReply: null,
      tools: [
        {
          tool: "searchStores",
          params: { query: attivitaRichiesta.termine, limit: 8 },
        },
      ],
    };
  }

  if (RE_PIATTAFORMA.test(ultimo)) {
    return {
      directReply: /\b(what|how)\b/i.test(ultimo)
        ? "Radici Calabria is the local platform for your city. It brings together local businesses, products and prices, offers and promotions, events, news and editorial content. You can search for businesses, compare products, check opening hours and contact local shops."
        : "Radici Calabria è la piattaforma locale della tua città: raccoglie le attività commerciali del territorio con i loro negozi, prodotti e prezzi, offerte e promozioni, eventi, notizie e contenuti editoriali. Puoi cercare attività, confrontare prodotti, vedere orari e contatti e contattare i negozi direttamente.",
      tools: [],
    };
  }
  if (richiestaFilierePino(ultimo)) {
    return {
      directReply: null,
      tools: [{ tool: "searchFiliere", params: { query: ultimo, limit: 10 } }],
    };
  }
  if (richiestaNotiziePino(ultimo)) {
    return {
      directReply: null,
      tools: [{ tool: "searchNews", params: { query: ultimo, limit: 6 } }],
    };
  }
  // Domanda informativa («Cos'è la Sila?», «Parlami di filiera»): i testi
  // editoriali del sito sono la fonte. Va prima dei chip territorio/filiere,
  // che altrimenti risponderebbero con un elenco invece che con una
  // spiegazione.
  if (richiestaConoscenzaPino(ultimo)) {
    return {
      directReply: null,
      tools: [{ tool: "searchConoscenza", params: { query: ultimo, limit: 6 } }],
    };
  }
  const strumentoTerritorio = strumentoTerritorioFilierePino(ultimo);
  if (strumentoTerritorio) {
    return {
      directReply: null,
      tools: [{ tool: strumentoTerritorio, params: { query: ultimo, limit: 6 } }],
    };
  }
  if (richiestaContenutiEditorialiPino(ultimo)) {
    return {
      directReply: null,
      tools: [{ tool: "searchContent", params: { query: ultimo, limit: 6 } }],
    };
  }
  // "e domani?" dopo una richiesta di eventi resta sugli eventi, con il nuovo
  // intervallo: non diventa una ricerca generica né perde il contesto.
  if (utenti.length >= 2 && rilevaPeriodoEventiPino(ultimo)) {
    const precedente = utenti[utenti.length - 2] ?? "";
    if (RE_EVENTI_PINO.test(precedente)) {
      return { directReply: null, tools: [{ tool: "searchEvents", params: {} }] };
    }
  }
  if (RE_CHIACCHIERA.test(ultimo)) {
    return {
      directReply: inglese
        ? "Sure! I'm here to help you find local shops, products, offers and events. What are you looking for?"
        : "Va bene, sono qui! Posso aiutarti a trovare negozi, prodotti, offerte ed eventi nella tua città. Dimmi pure cosa cerchi.",
      tools: [],
    };
  }

  // ── Pino Conversazionale v1: follow-up sul risultato precedente ───────────
  // Una richiesta BREVE ("solo aperti ora", "solo economici", "fammi vedere
  // altro", "vicino a me"...) NON deve diventare una ricerca generica: mantiene
  // il SOGGETTO della richiesta precedente e ne modifica i risultati. Il filtro
  // viene applicato DOPO il recupero (vedi rispostaFollowUp).
  // "aperto ora" da solo non ha un soggetto: non è una ricerca di prodotti.
  if (/^(?:aperto|aperta|aperti|aperte)\s+(?:ora|adesso)\s*[?.!]*$/i.test(ultimo)) {
    return {
      directReply: inglese
        ? "Open now — what should I check? Tell me the business or the type of shop (for example a bar, a pharmacy or a restaurant) and I'll check the published hours."
        : "Aperto cosa? Dimmi l'attività o il tipo di negozio (per esempio bar, farmacia o ristorante) e controllo gli orari pubblicati.",
      tools: [],
    };
  }
  // "vicino a me" senza una lista precedente: dichiara il limite reale.
  if (rilevaFollowUp(ultimo)?.tipo === "vicino" && nomiGiaMostrati(storico).length === 0) {
    return {
      directReply: inglese
        ? "I don't know your location, so I can't calculate distances (the browser doesn't send geolocation to Radici Calabria). Tell me the area or street and I'll filter by that."
        : "Non conosco la tua posizione, quindi non posso calcolare le distanze (a Radici Calabria non arriva la geolocalizzazione dal browser). Dimmi la zona o la via e filtro di conseguenza.",
      tools: [],
    };
  }
  const followUp = rilevaFollowUp(ultimo);
  if (followUp && utenti.length >= 2 && (analisi.intent === "generic" || analisi.confidence === "bassa")) {
    const soggetto = soggettoPrecedente(utenti);
    if (soggetto) {
      // Se il soggetto precedente era una lista di offerte/eventi, il follow-up
      // resta su quella superficie (non su negozi/prodotti).
      if (RE_OFFERTE_PINO.test(soggetto)) {
        return { directReply: null, tools: [{ tool: "searchOffers", params: {} }], followUp };
      }
      if (RE_EVENTI_PINO.test(soggetto)) {
        return { directReply: null, tools: [{ tool: "searchEvents", params: {} }], followUp };
      }
      const analisiPrec = analizzaIntentoPino(soggetto);
      // "fammi vedere altro" allarga il recupero per poter mostrare opzioni
      // diverse da quelle già elencate.
      const limiteAlto = followUp.tipo === "altro" ? 20 : undefined;
      const giaMostrati = followUp.tipo === "altro" ? nomiGiaMostrati(storico) : [];

      // Mantieni la superficie PRODOTTI anche nei follow-up di una ricerca
      // alimentare esplicita: "Show me more" non deve trasformarsi in negozi.
      if (isExplicitFoodProductRequest(soggetto)) {
        return {
          directReply: null,
          tools: [{
            tool: "searchProducts",
            params: {
              query: normalizzaQueryCatalogo(soggetto),
              limit: limiteAlto ?? 8,
              ...(limiteAlto ? { escludiNomi: giaMostrati } : {}),
            },
          }],
          followUp,
        };
      }

      let tools: ToolInvocation[] = [];
      if (analisiPrec.intent !== "generic" && analisiPrec.confidence !== "bassa") {
        tools = pianoIntento(analisiPrec, soggetto).map((t) => ({
          tool: t.tool,
          params: {
            query: t.query,
            ...(limiteAlto
              ? { limit: limiteAlto, escludiNomi: giaMostrati }
              : t.tool === "searchProducts"
                ? { limit: 8 }
                : {}),
          },
        }));
      }
      if (tools.length === 0) {
        tools = [
          {
            tool: "searchStores",
            params: {
              query: soggetto,
              ...(limiteAlto ? { limit: limiteAlto, escludiNomi: giaMostrati } : {}),
            },
          },
          {
            tool: "searchProducts",
            params: {
              query: soggetto,
              limit: limiteAlto ?? 8,
              ...(limiteAlto ? { escludiNomi: giaMostrati } : {}),
            },
          },
        ];
      }
      return { directReply: null, tools, followUp };
    }
  }

  // ── Riferimenti a un risultato già mostrato ("il secondo", "quello lì") ──
  // Senza questa risoluzione il riferimento diventava una ricerca generica su
  // "secondo"/"quello". Il nome viene preso SOLO dall'elenco che Pino ha
  // realmente mostrato; se non è risolvibile, Pino lo dice.
  const riferimento = rilevaRiferimentoRisultatoPino(ultimo);
  if (
    riferimento &&
    utenti.length >= 2 &&
    ultimo.split(/\s+/).filter(Boolean).length <= 5
  ) {
    const nomi = nomiGiaMostrati(storico);
    if (nomi.length === 0) {
      return {
        directReply: inglese
          ? "I haven't shown you a list yet, so there's nothing to pick. Tell me what you're looking for first."
          : "Non ho ancora mostrato una lista da cui scegliere. Dimmi prima cosa cerchi e poi potrai indicarmi il primo, il secondo o l'ultimo.",
        tools: [],
      };
    }

    let scelto: string | null = null;
    if (riferimento.tipo === "ordinale") {
      const indice = riferimento.indice < 0 ? nomi.length - 1 : riferimento.indice;
      scelto = nomi[indice] ?? null;
      if (!scelto) {
        return {
          directReply: inglese
            ? `The previous list had ${nomi.length} results, so I can't pick that one. Tell me the name you're interested in.`
            : `Nell'ultima lista c'erano ${nomi.length} risultati: non posso scegliere quello che mi hai indicato. Dimmi il nome di quello che ti interessa.`,
          tools: [],
        };
      }
    } else if (nomi.length === 1) {
      scelto = nomi[0];
    } else {
      return {
        directReply: inglese
          ? `There are several results in the previous list: tell me the name of the one you mean (${nomi.slice(0, 5).join(", ")}).`
          : `Nell'ultima lista ci sono più risultati: dimmi il nome di quello che intendi (${nomi.slice(0, 5).join(", ")}).`,
        tools: [],
      };
    }

    return {
      directReply: null,
      tools: [{ tool: "searchAll", params: { query: scelto, limit: 3 } }],
    };
  }

  // Il piano locale deterministico ha la precedenza sul planner semantico per
  // un alimento concreto: "pasta", "quanto costa la pasta?" e "pasta sotto
  // 5 euro" sono prodotti, non tre vetrine di negozi. Il planner LLM può
  // classificare "pasta" come attività e perdere il catalogo; qui il soggetto
  // alimentare e il budget già estratti restano la fonte autorevole.
  // «Che varianti ha la Birra Mythos?» chiede le varianti di un prodotto
  // concreto: non è un conteggio aggregato e deve passare dal catalogo, dove
  // il tool arricchisce il prodotto con le varianti attive pubblicate.
  if (rilevaRichiestaVariantiProdottoPino(ultimo)) {
    const soggettoVarianti = estraiSoggettoVariantiPino(ultimo);
    if (soggettoVarianti) {
      return {
        directReply: null,
        tools: [
          {
            tool: "searchProducts",
            params: { query: soggettoVarianti, limit: 8 },
          },
        ],
      };
    }
  }

  const pianoProdottoLocale = pianoLocaleIntelligente(ultimo, analisi);
  if (
    pianoProdottoLocale?.surface === "products" &&
    (pianoProdottoLocale.intent === "food" ||
      pianoProdottoLocale.intent === "product" ||
      pianoProdottoLocale.intent === "drink") &&
    pianoProdottoLocale.query.trim()
  ) {
    return {
      directReply: null,
      tools: [
        {
          tool: "searchProducts",
          params: {
            query:
              pulisciCorniceRicercaPino(pianoProdottoLocale.query) ||
              pianoProdottoLocale.query,
            maxPrice: pianoProdottoLocale.maxPrice,
            minPrice: pianoProdottoLocale.minPrice,
            citta: pianoProdottoLocale.city ?? undefined,
            esclusioni: pianoProdottoLocale.exclusions.length
              ? pianoProdottoLocale.exclusions
              : undefined,
            limit: 8,
          },
        },
      ],
    };
  }

  // Una richiesta esplicita di un alimento come bene da acquistare deve
  // interrogare il catalogo prodotti, non aggiungere automaticamente panifici
  // e ristoranti. Questo evita che una ricerca "pasta" diventi una lista negozi.
  if (isExplicitFoodProductRequest(ultimo)) {
    const queryProdotto =
      semantica?.query?.trim() ||
      pulisciCorniceRicercaPino(ultimo) ||
      normalizzaQueryCatalogo(ultimo);
    return {
      directReply: null,
      tools: [{
        tool: "searchProducts",
        params: {
          query: queryProdotto,
          maxPrice: semantica?.maxPrice,
          minPrice: semantica?.minPrice,
          esclusioni: semantica?.exclusions,
          limit: 8,
        },
      }],
    };
  }

  // Orari, indirizzo e telefono di un'attività: il soggetto va estratto dalla
  // cornice («è aperto la domenica il Panificio Zini?» → «panificio zini»).
  // Il ramo sta DOPO il prodotto esplicito per non dirottare «quanto costa il
  // telefono?»: lì «telefono» è un bene, non un recapito.
  const infoAttivitaRichiesta = rilevaRichiestaInfoAttivitaPino(ultimo);
  if (infoAttivitaRichiesta) {
    const soggettoInfo = estraiSoggettoInfoAttivitaPino(ultimo);
    if (soggettoInfo) {
      return {
        directReply: null,
        tools: [
          { tool: "searchStores", params: { query: soggettoInfo, limit: 6 } },
        ],
      };
    }
  }

  // ── Pino Semantic Planner v2 ─────────────────────────────────────────────
  // Per richieste naturali/composte il planner trasforma il linguaggio umano
  // in un piano strutturato: soggetto + sinonimi + prezzo + esclusioni +
  // città + "aperto ora". I tool restano deterministici e grounded.
  if (semantica && semantica.confidence !== "bassa" && semantica.query) {
    const base = semantica.query;
    const paramsBase: ToolParams = {
      query: base,
      citta: semantica.city ?? undefined,
      esclusioni: semantica.exclusions.length ? semantica.exclusions : undefined,
      apertiOra: semantica.openNow || undefined,
      maxPrice: semantica.maxPrice,
      minPrice: semantica.minPrice,
      limit: 8,
    };

    if (semantica.surface === "stores") {
      return {
        directReply: null,
        tools: [{ tool: "searchStores", params: paramsBase }],
      };
    }

    if (semantica.surface === "products") {
      return {
        directReply: null,
        tools: [{ tool: "searchProducts", params: paramsBase }],
      };
    }

    if (semantica.surface === "both") {
      const tools: ToolInvocation[] = [
        { tool: "searchProducts", params: paramsBase },
        { tool: "searchStores", params: { ...paramsBase, maxPrice: undefined, minPrice: undefined } },
      ];
      return { directReply: null, tools };
    }  }

  // Follow-up con vincolo di prezzo ("sotto 500 euro", "massimo 100 euro"):
  // riusa il SOGGETTO della richiesta precedente con maxPrice, così il
  // contesto viene mantenuto in modo deterministico.
  if (utenti.length >= 2) {
    const precedente = utenti[utenti.length - 2] ?? "";
    const prezzo = ultimo.match(/(\d{1,6})/)?.[1];
    if (prezzo && RE_VINCOLO.test(ultimo)) {
      const soggetto = eQuerySostanziale(precedente) ?? precedente;
      if (soggetto) {
        return {
          directReply: null,
          tools: [
            {
              tool: "searchProducts",
              params: { query: soggetto, maxPrice: parseInt(prezzo, 10) },
            },
          ],
        };
      }
    }
  }

  // Follow-up con vincolo di città ("solo a Castrovillari"): riusa il SOGGETTO
  // precedente filtrando per città (mantiene il contesto della ricerca).
  if (utenti.length >= 2) {
    const precedente = utenti[utenti.length - 2] ?? "";
    const mCitta = ultimo.match(/solo\s+a\s+([a-zà-ù0-9\s-]+)/i);
    const citta = mCitta
      ? mCitta[1].trim().replace(/\s+.*/, "").toLowerCase()
      : "";
    if (citta && citta.length >= 3) {
      const soggetto = eQuerySostanziale(precedente) ?? precedente;
      if (soggetto) {
        return {
          directReply: null,
          tools: [
            { tool: "searchStores", params: { query: soggetto, citta } },
          ],
        };
      }
    }
  }

  // ── Pino Intent Layer v1 ─────────────────────────────────────────────────
  // L'intento è già classificato PRIMA di ogni ricerca. Da qui il piano è
  // guidato dall'intento:
  //   - generic → nessuna ricerca forzata: Pino chiede di specificare;
  //   - confidenza alta/media → piano deterministico coerente con l'intento;
  //   - confidenza bassa (nessun segnale di dominio) → decide il planner LLM,
  //     esattamente come prima dell'intent layer.
  // S6.2 — Richiesta breve di prodotto con esclusione: la comprensione
  // lessicale basta, non serve attendere la selezione LLM.
  const invocazioniEsclusione = pianoProdottoEsclusionePino(
    analisi,
    semantica,
    richiestaContestuale || utenti[utenti.length - 1] || ""
  );
  if (invocazioniEsclusione) {
    return { directReply: null, tools: invocazioniEsclusione };
  }

  if (analisi.intent === "generic") {
    return {
      directReply: inglese
        ? "What are you looking for in Castrovillari — a product, a shop, a service or a gift idea? A few details will help me give you a more precise answer."
        : "Dimmi cosa cerchi a Castrovillari: un prodotto, un negozio, un servizio o un'idea regalo. Più dettagli mi dai, più preciso sarò.",
      tools: [],
    };
  }

  if (analisi.confidence !== "bassa") {
    const infoAttivita = rilevaRichiestaInfoAttivitaPino(ultimo);
    const soggettoInfo = infoAttivita ? estraiSoggettoInfoAttivitaPino(ultimo) : "";
    const piano = pianoIntento(analisi, soggettoInfo || ultimo);
    if (piano.length > 0) {
      return {
        directReply: null,
        tools: piano.map((t) => ({
          tool: t.tool,
          params: {
            query: t.query,
            ...(t.tool === "searchProducts" ? { limit: 8 } : {}),
            ...(t.tool === "searchStores" && semantica?.openNow && infoAttivita !== "stato"
              ? { apertiOra: true }
              : {}),
          },
        })),
      };
    }
  }

  return null;
}

// ─── Fallback testuale quando la risposta finale LLM fallisce ────────────────

/** Risultati tipizzati → struttura per la composizione testuale (riuso). */
type ProdottoRisultatoTestualePino = RisultatiRecuperati["prodotti"][number] & {
  ha_varianti?: boolean;
};
type RisultatiRecuperatiPino = Omit<RisultatiRecuperati, "prodotti"> & {
  prodotti: ProdottoRisultatoTestualePino[];
};

function aRisultatiRecuperati(
  negozi: NegozioRicerca[],
  prodotti: ProdottoRicerca[],
  extra: Partial<RisultatiRecuperati> = {}
): RisultatiRecuperatiPino {
  return {
    negozi: negozi.map((n) => ({
      nome: n.nome,
      categoria: n.categoria ?? null,
      descrizione: n.descrizione ?? null,
      indirizzo: n.indirizzo ?? null,
      telefono: n.telefono ?? null,
      servizi: (n as NegozioConServiziPino).serviziTrovati ?? [],
    })),
    prodotti: prodotti.map((p) => ({
      nome: p.nome,
      prezzo: p.prezzo,
      negozio_nome: p.negozio_nome,
      categoria: p.categoria,
      descrizione: p.descrizione,
      slug: p.slug ?? null,
      ha_varianti: p.ha_varianti === true,
      varianti: (p as ProdottoConVariantiPino).varianti ?? [],
    })),
    offerte: [],
    eventi: [],
    notizie: [],
    contenuti: [],
    conoscenza: extra.conoscenza ?? [],
    categorie: [],
    meteo: null,
    farmacie: [],
    ...extra,
  };
}

/** Formattazione deterministica del prezzo di un prodotto Pino. */
export function formattaPrezzoProdottoPino(
  prodotto: Pick<ProdottoRicerca, "prezzo" | "ha_varianti">,
  lingua: "it" | "en" = "it"
): string {
  const prezzo = prezzoNumerico(prodotto?.prezzo);
  const inglese = lingua === "en";
  if (prezzo == null || prezzo <= 0) {
    return inglese ? "Price not available" : "Prezzo non disponibile";
  }
  if (prodotto?.ha_varianti === true) {
    return inglese ? `From €${prezzo}` : `A partire da €${prezzo}`;
  }
  return `€${prezzo}`;
}

/** Sezioni testuali dei risultati (condivise tra risposta normale e follow-up). */
function sezioniRisultati(
  risultati: RisultatiRecuperatiPino,
  budget?: number | null,
  lingua: "it" | "en" = "it"
): string[] {
  const inglese = lingua === "en";
  const sezioni: string[] = [];

  if (risultati.prodotti.length > 0) {
    sezioni.push(
      (inglese ? "**Products found**\n" : "**Prodotti trovati**\n") +
        risultati.prodotti
          .slice(0, 5)
          .map((p) => {
            const prezzo = prezzoNumerico(p.prezzo);
            const fuoriBudget =
              budget != null && prezzo != null && prezzo > 0 && prezzo > budget;
            // S5.3: il prezzo con varianti è il minimo delle varianti attive,
            // quindi va presentato come "a partire da", mai come prezzo della
            // variante richiesta. Un prezzo assente non diventa zero.
            // Nella riga dell'elenco la frase resta in minuscolo, come prima.
            const prezzoCanonico = formattaPrezzoProdottoPino(p, lingua);
            const prezzoTesto =
              prezzoCanonico.charAt(0).toLocaleLowerCase() + prezzoCanonico.slice(1);
            const varianti = (p.varianti ?? [])
              .filter((variante) => variante.nome)
              .map(
                (variante) =>
                  `${variante.nome}${variante.prezzo != null ? ` €${variante.prezzo}` : ""}`
              )
              .join(", ");
            const nomeProdotto = p.slug ? `[${p.nome}](/prodotto/${p.slug})` : `**${p.nome}**`;
            return `- ${nomeProdotto} — ${prezzoTesto} (${p.negozio_nome || (inglese ? "unknown store" : "negozio sconosciuto")})${varianti ? ` — ${inglese ? "variants" : "varianti"}: ${varianti}` : ""}${fuoriBudget ? (inglese ? " — **over budget**" : " — **oltre il budget**") : ""}`;
          })
          .join("\n")
    );
  }
  if (risultati.negozi.length > 0) {
    sezioni.push(
      (inglese ? "**Relevant stores**\n" : "**Negozi pertinenti**\n") +
        risultati.negozi
          .slice(0, 5)
          .map((n) => `- **${n.nome}**${n.categoria ? ` (${n.categoria})` : ""}`)
          .join("\n")
    );
  }
  if (risultati.offerte.length > 0) {
    sezioni.push(
      (inglese ? "**Offers**\n" : "**Offerte**\n") +
        risultati.offerte
          .slice(0, 4)
          .map((o) => `- **${o.titolo}**${o.prezzo_offerta != null ? ` — €${o.prezzo_offerta}` : ""} (${o.negozio_nome || (inglese ? "unknown store" : "negozio sconosciuto")})`)
          .join("\n")
    );
  }
  if (risultati.eventi.length > 0) {
    sezioni.push(
      (inglese ? "**Events**\n" : "**Eventi**\n") +
        risultati.eventi
          .slice(0, 4)
          .map((e) => `- **${e.titolo}**${e.data_inizio ? ` — ${e.data_inizio.slice(0, 10)}` : ""}${e.data_fine ? `–${e.data_fine.slice(0, 10)}` : ""} (${e.negozio_nome || (inglese ? "unknown store" : "negozio sconosciuto")})`)
          .join("\n")
    );
  }
  if (risultati.notizie.length > 0) {
    sezioni.push(
      (inglese ? "**Latest news**\n" : "**Ultime notizie**\n") +
        risultati.notizie
          .slice(0, 4)
          .map((n) => `- **${n.titolo}** — ${n.fonte}${n.data ? `, ${n.data.slice(0, 10)}` : ""}${n.estratto ? `. ${n.estratto.slice(0, 140)}` : ""} [${inglese ? "read" : "leggi"}](${n.url})`)
          .join("\n")
    );
  }
  if (risultati.contenuti.length > 0) {
    sezioni.push(
      (inglese ? "**Editorial content**\n" : "**Contenuti editoriali**\n") +
        risultati.contenuti
          .slice(0, 4)
          .map((c) => `- **${c.titolo}**${c.autore ? ` — ${c.autore}` : ""}${c.estratto ? `. ${c.estratto.slice(0, 140)}` : ""} [${inglese ? "read" : "leggi"}](${c.url})`)
          .join("\n")
    );
  }
  if (risultati.meteo) {
    sezioni.push(
      `**${inglese ? "Castrovillari weather" : "Meteo Castrovillari"}**\n- ${inglese ? "Now" : "Ora"}: ${risultati.meteo.temperatura}°C, ${risultati.meteo.descrizione}; ${inglese ? "today" : "oggi"} ${risultati.meteo.oggi.minima}°/${risultati.meteo.oggi.massima}°. ${inglese ? "Tomorrow" : "Domani"}: ${risultati.meteo.domani.descrizione}, ${risultati.meteo.domani.minima}°/${risultati.meteo.domani.massima}°.`
    );
  }
  if (risultati.farmacie.length > 0) {
    sezioni.push(
      (inglese ? "**Verified pharmacies**\n" : "**Farmacie verificate**\n") +
        risultati.farmacie
          .slice(0, 5)
          .map((f) => `- **${f.nome}**${f.stato ? ` — ${f.stato}` : (inglese ? " — status unverified" : " — stato non verificato")}${f.turno ? ` — ${f.turno}` : ""}${f.telefono ? ` — tel. ${f.telefono}` : ""}`)
          .join("\n")
    );
  }
  return sezioni;
}

function contaRisultati(risultati: RisultatiRecuperati): number {
  return (
    risultati.negozi.length +
    risultati.prodotti.length +
    risultati.offerte.length +
    risultati.eventi.length +
    risultati.notizie.length +
    risultati.contenuti.length +
    (risultati.meteo ? 1 : 0) +
    risultati.farmacie.length
  );
}

function descriviCriteriRicerca(semantica?: PinoSemanticPlan, lingua: "it" | "en" = "it"): string {
  if (!semantica || semantica.confidence === "bassa" || !semantica.query) return "";

  const criteri: string[] = [];
  if (semantica.city) criteri.push(semantica.city);
  if (semantica.openNow) criteri.push(lingua === "en" ? "open now" : "aperto ora");
  if (semantica.minPrice != null && semantica.maxPrice != null) {
    criteri.push(lingua === "en" ? `between €${semantica.minPrice} and €${semantica.maxPrice}` : `tra €${semantica.minPrice} e €${semantica.maxPrice}`);
  } else if (semantica.maxPrice != null) {
    criteri.push(lingua === "en" ? `up to €${semantica.maxPrice}` : `fino a €${semantica.maxPrice}`);
  } else if (semantica.minPrice != null) {
    criteri.push(lingua === "en" ? `from €${semantica.minPrice}` : `da €${semantica.minPrice}`);
  }

  if (criteri.length === 0) return "";
  return lingua === "en" ? `I searched for **${semantica.query}** ${criteri.join(" · ")}.` : `Ho cercato **${semantica.query}** ${criteri.join(" · ")}.`;
}

/**
 * M5-A / S19 — Il fallback è vuoto solo quando la selezione era fallita:
 * nessuna invocazione eseguita, nessuna richiesta di servizio e nessun
 * risultato da mostrare. Un catalogo davvero vuoto (selezione riuscita) non
 * deve ricevere il messaggio di indisponibilità.
 */
export function fallbackSelezioneVuotaPino(esito: {
  selezioneOk: boolean;
  richiestaServizio: unknown;
  negozi: readonly unknown[];
  prodotti: readonly unknown[];
  offerte: readonly unknown[];
  eventi: readonly unknown[];
  notizie?: readonly unknown[];
  contenuti?: readonly unknown[];
  categorie: readonly unknown[];
}): boolean {
  return (
    !esito.selezioneOk &&
    !esito.richiestaServizio &&
    esito.negozi.length === 0 &&
    esito.prodotti.length === 0 &&
    esito.offerte.length === 0 &&
    esito.eventi.length === 0 &&
    (esito.notizie?.length ?? 0) === 0 &&
    (esito.contenuti?.length ?? 0) === 0 &&
    esito.categorie.length === 0
  );
}

/**
 * Indisponibilità temporanea della selezione AI: distinta da un catalogo
 * senza risultati. Usa la lingua già rilevata da Pino, senza forzare l'italiano.
 */
export function messaggioIndisponibilitaAI(lingua: "it" | "en" = "it"): string {
  return lingua === "en"
    ? "The smart search service is temporarily having trouble. I found no results with the alternative search, but that does not mean the product or service is not in the catalogue. You can try again shortly, browse the Shops section, or tell me a category or a shop."
    : "Il servizio di ricerca è momentaneamente in difficoltà: non ho potuto consultare il catalogo. Non è un catalogo vuoto, e questo non significa che il prodotto o servizio non esista. Puoi riprovare tra poco, esplorare la sezione Negozi oppure indicarmi una categoria o un negozio della zona.";
}

export function fallbackTestuale(
  risultati: RisultatiRecuperati,
  notaVincolo = "",
  intent?: PinoIntent,
  semantica?: PinoSemanticPlan,
  budget?: number | null,
  lingua: "it" | "en" = "it",
  opzioni: { introduzione?: string | null } = {}
): string {
  const inglese = lingua === "en";
  const sezioni = sezioniRisultati(risultati, budget, lingua);
  const totale = contaRisultati(risultati);
  const criteri = descriviCriteriRicerca(semantica, lingua);

  if (totale === 0) {
    if (criteri) {
        return inglese ? `${criteri} I couldn’t find results matching these criteria. I can broaden the search by relaxing a filter, changing the area, or looking for alternatives.` : `${criteri} Non trovo risultati con questi criteri. Posso allargare la ricerca togliendo un vincolo, cambiando zona o cercando un'alternativa.`;
    }
    // Anche senza risultati Pino deve restare proattivo: non scarica il
    // problema sull'utente con una frase passiva, ma suggerisce come
    // proseguire la ricerca.
    return inglese ? "I couldn’t find results for this request. I can try related categories, similar products, a different price range, or local stores that may carry it." : "Non trovo risultati per questa richiesta. Posso provare a cercare per categoria, sinonimo o negozio: ad esempio dimmi se vuoi un prodotto simile, una fascia di prezzo oppure un'attività che potrebbe averlo.";
  }

  const soloNegozi =
    risultati.prodotti.length === 0 &&
    risultati.negozi.length > 0 &&
    risultati.offerte.length === 0 &&
    risultati.eventi.length === 0 &&
    risultati.notizie.length === 0 &&
    risultati.contenuti.length === 0;

  // Messaggio di apertura: dice sempre all'utente COSA ha trovato e cosa no,
  // in modo naturale. Per i servizi non ha senso parlare di "prodotto esatto".
  let introduzione = criteri ? `${criteri}\n\n` : "";
  if (risultati.prodotti.length > 0) {
    const n = risultati.prodotti.length;
    if (budget != null && Number.isFinite(budget)) {
      const entroBudget = risultati.prodotti.filter((p) => {
        const prezzo = prezzoNumerico(p.prezzo);
        return prezzo != null && prezzo > 0 && prezzo <= budget;
      }).length;
      // Prodotti senza prezzo pubblicato: non sono né dentro né fuori budget,
      // quindi non possiamo presentarli come "alternative più care" né
      // dichiarare che tutti i risultati rispettano la cifra.
      const senzaPrezzo = risultati.prodotti.filter(
        (p) => prezzoNumerico(p.prezzo) == null
      ).length;
      if (entroBudget === 0) {
        introduzione +=
          senzaPrezzo === 0
            ? (inglese ? `No products are within the €${budget} budget, so these are the closest alternatives, all above that amount.\n\n` : `Nessun prodotto rientra nel budget di €${budget}: ecco le alternative più vicine, tutte oltre la cifra indicata.\n\n`)
            : (inglese ? `No product with a published price is within the €${budget} budget: these alternatives are either above that amount or have no published price.\n\n` : `Nessun prodotto con prezzo pubblicato rientra nel budget di €${budget}: queste alternative superano la cifra indicata oppure non hanno un prezzo disponibile.\n\n`);
      } else if (entroBudget < n) {
        introduzione +=
          senzaPrezzo === 0
            ? (inglese ? `I found ${n} ${n === 1 ? "product" : "products"}: first those within the €${budget} budget, then more expensive alternatives.\n\n` : `Ho trovato ${n} ${n === 1 ? "prodotto" : "prodotti"}: prima quelli entro il budget di €${budget}, poi le alternative più care.\n\n`)
            : (inglese ? `I found ${n} ${n === 1 ? "product" : "products"}: first those within the €${budget} budget, then more expensive alternatives or products without a published price.\n\n` : `Ho trovato ${n} ${n === 1 ? "prodotto" : "prodotti"}: prima quelli entro il budget di €${budget}, poi le alternative più costose o senza prezzo disponibile.\n\n`);
      } else {
        introduzione += inglese ? `I found ${n} ${n === 1 ? "product" : "products"} within the €${budget} budget.\n\n` : `Ho trovato ${n} ${n === 1 ? "prodotto" : "prodotti"} entro il budget di €${budget}.\n\n`;
      }
    } else {
      introduzione += inglese ? `I found ${n} ${n === 1 ? "product" : "products"} matching your search.\n\n` : `Ho trovato ${n} ${n === 1 ? "prodotto" : "prodotti"} che ${n === 1 ? "corrisponde" : "corrispondono"} alla tua ricerca.\n\n`;
    }
  } else if (soloNegozi) {
    // Un'apertura dedicata evita di dire «non ho trovato esattamente quello
    // che cerchi» quando l'utente ha nominato un'attività e la vetrina
    // trovata è proprio quella (es. «panificio» → Panificio Zini).
    introduzione += opzioni.introduzione?.trim()
      ? `${opzioni.introduzione.trim()}\n\n`
      : intent === "service"
        ? (inglese ? "I did not find the exact item, but these businesses may help.\n\n" : "Non ho trovato quello che cerchi, ma queste attività potrebbero aiutarti.\n\n")
        : (inglese ? "I did not find an exact match, but these businesses may help.\n\n" : "Non ho trovato esattamente quello che cerchi, ma queste attività potrebbero aiutarti.\n\n");
  } else if (totale > 0) {
    introduzione += inglese ? "I found some information relevant to your search.\n\n" : "Ho trovato alcune informazioni pertinenti alla tua ricerca.\n\n";
  }

  const motivazione = soloNegozi && !inglese ? motivoCategoria(risultati.negozi) : null;
  const nota = notaVincolo && !inglese ? `\n\n_${notaVincolo}_` : "";
  return (
    introduzione +
    sezioni.join("\n\n") +
    (motivazione ? "\n\n" + motivazione : "") +
    nota
  );
}

// ─── Risposta ai follow-up (Pino Conversazionale v1) ─────────────────────────
// Ogni follow-up MODIFICA i risultati del soggetto precedente: nessuna ricerca
// generica. Se il filtro non è applicabile sui dati reali, Pino lo dice in modo
// onesto invece di inventare.

async function rispostaFollowUp(input: {
  followUp: FollowUp;
  negozi: NegozioRicerca[];
  prodotti: ProdottoRicerca[];
  storico: MessaggioAssistente[];
  analisi: PinoIntentAnalysis;
  inizio: number;
  lingua?: "it" | "en";
}): Promise<RispostaAssistente> {
  const { followUp, negozi, prodotti, storico, analisi, inizio } = input;
  const lingua = input.lingua ?? rilevaLinguaConversazionePino(storico);
  const inglese = lingua === "en";
  const base = {
    processingMs: Date.now() - inizio,
    source: "assistente" as const,
    intent: analisi.intent,
    followUp: followUp.tipo,
  };

  const senzaPrecedenti = negozi.length === 0 && prodotti.length === 0;
  if (senzaPrecedenti) {
    return {
      ...base,
      negozi: [],
      prodotti: [],
      risposta: inglese
        ? "I don't have previous results to filter yet. Tell me what you're looking for first, and then I can apply that filter."
        : "Non avevo risultati precedenti da filtrare. Dimmi cosa cerchi e poi potrò applicare il filtro che hai indicato.",
    };
  }

  if (followUp.tipo === "aperti") {
    const ids = [...negozi.map((n) => n.id), ...prodotti.map((p) => p.negozio_id)];
    const orari = await orariPerNegozi(ids);
    const negoziAperti = negozi.filter((n) => apertoOra(orari.get(n.id)) === true);
    const prodottiAperti = prodotti.filter((p) => apertoOra(orari.get(p.negozio_id)) === true);
    if (negoziAperti.length === 0 && prodottiAperti.length === 0) {
      return {
        ...base,
        negozi: [],
        prodotti: [],
        risposta: inglese
          ? "None of the previous businesses can be verified as open right now based on the opening hours listed on Radici Calabria."
          : "Tra i risultati precedenti, nessuna attività risulta aperta ora secondo gli orari registrati su Radici Calabria.",
      };
    }
    const corpo = sezioniRisultati(aRisultatiRecuperati(negoziAperti, prodottiAperti), undefined, lingua).join("\n\n");
    return {
      ...base,
      negozi: negoziAperti,
      prodotti: prodottiAperti,
      risposta: inglese
        ? "Among the previous results, these businesses are listed as open now:\n\n" + corpo
        : "Tra i risultati precedenti, queste sono le attività aperte ora:\n\n" + corpo,
    };
  }

  if (followUp.tipo === "economici") {
    if (prodotti.length > 0) {
      const ordinati = [...prodotti].sort((a, b) => Number(a.prezzo) - Number(b.prezzo));
      const quanti = Math.max(1, Math.ceil(ordinati.length / 2));
      const economici = ordinati.slice(0, quanti);
      const corpo = sezioniRisultati(aRisultatiRecuperati([], economici), undefined, lingua).join("\n\n");
      return {
        ...base,
        negozi: [],
        prodotti: economici,
        risposta: (inglese
          ? "Among the previous results, here are the lower-priced options:\n\n"
          : "Tra i risultati precedenti, ecco le opzioni più economiche:\n\n") + corpo,
      };
    }
    const corpo = sezioniRisultati(aRisultatiRecuperati(negozi, []), undefined, lingua).join("\n\n");
    return {
      ...base,
      negozi,
      prodotti: [],
      risposta: inglese
        ? "Stores don't have a price attached, so I can't rank them by price. The 'cheaper' filter applies to products. Here are the businesses already found:\n\n" + corpo
        : "I negozi non hanno un prezzo associato, quindi non posso ordinarli per economicità: il filtro \"economici\" vale sui prodotti. Ecco le attività già trovate:\n\n" + corpo,
    };
  }

  if (followUp.tipo === "vicino") {
    const corpo = sezioniRisultati(aRisultatiRecuperati(negozi, prodotti), undefined, lingua).join("\n\n");
    return {
      ...base,
      negozi,
      prodotti,
      risposta: inglese
        ? "I don't have your location, so I can't calculate distances to these businesses. Tell me an area or street and I can narrow things down. In the meantime, here are the previous results:\n\n" + corpo
        : "Non conosco la tua posizione, quindi non posso calcolare la distanza dalle attività (a Radici Calabria non arriva la geolocalizzazione dal browser). Dimmi la zona o la via e filtro di conseguenza. Intanto ecco i risultati precedenti:\n\n" + corpo,
    };
  }

  const giaMostrati = new Set(nomiGiaMostrati(storico));
  const giaMostrato = (nome: string) => giaMostrati.has(nome.toLowerCase().trim());
  const nuoviNegozi = negozi.filter((n) => !giaMostrato(n.nome));
  const nuoviProdotti = prodotti.filter((p) => !giaMostrato(p.nome));

  if (nuoviNegozi.length === 0 && nuoviProdotti.length === 0) {
    return {
      ...base,
      negozi: [],
      prodotti: [],
      risposta: inglese
        ? "I've already shown all the available options matching these criteria. Would you like to try a different area, category or price range?"
        : "Ho già mostrato tutte le opzioni disponibili per la tua ricerca: non ce ne sono altre con gli stessi criteri. Vuoi provare una zona diversa, un'altra categoria o un'altra fascia di prezzo?",
    };
  }
  const mostratiNegozi = nuoviNegozi.slice(0, 5);
  const mostratiProdotti = nuoviProdotti.slice(0, 5);
  const corpo = sezioniRisultati(aRisultatiRecuperati(mostratiNegozi, mostratiProdotti), undefined, lingua).join("\n\n");
  return {
    ...base,
    negozi: mostratiNegozi,
    prodotti: mostratiProdotti,
    risposta: (inglese
      ? "Here are some more options I haven't shown you yet:\n\n"
      : "Ecco altre opzioni che non ti avevo ancora mostrato:\n\n") + corpo,
  };
}

/**
 * Parametri della ricerca di secondo livello. Usa gli stessi limiti
 * VINCOLANTI della ricerca principale (`limitiVincolantiPino`, precedenza
 * esclusiva piano → comprensione): se il piano non ha prezzo ma il contratto
 * di comprensione sì, il recupero non deve perdere il budget. Il flag
 * `prezzoRigido` esiste solo quando c'è almeno un limite valido, così i
 * percorsi senza budget restano identici a prima.
 */
export function parametriRecuperoPino(
  piano: PinoSemanticPlan,
  comprensione?: PinoUnderstanding | null
): ToolParams {
  const limiti = limitiVincolantiPino(piano, comprensione);
  return {
    ...(piano.exclusions.length ? { esclusioni: piano.exclusions } : {}),
    ...(piano.city ? { citta: piano.city } : {}),
    ...(piano.openNow ? { apertiOra: true } : {}),
    ...(limiti?.maxPrice != null ? { maxPrice: limiti.maxPrice } : {}),
    ...(limiti?.minPrice != null ? { minPrice: limiti.minPrice } : {}),
    ...(limiti ? { prezzoRigido: true } : {}),
  };
}

/**
 * Barriera del recupero: con un budget vincolante nessun prodotto senza
 * prezzo, a zero o fuori fascia può rientrare dai risultati di secondo
 * livello. Senza `prezzoRigido` la lista resta intatta.
 */
export function filtraProdottiRecuperoPino(
  prodotti: ProdottoRicerca[],
  params: ToolParams
): ProdottoRicerca[] {
  if (params.prezzoRigido !== true) return prodotti;
  const maxPrice = params.maxPrice ?? null;
  const minPrice = params.minPrice ?? null;
  if (maxPrice == null && minPrice == null) return prodotti;
  return prodotti.filter((p) => prodottoRispettaBudgetPino(p, { maxPrice, minPrice }));
}

/**
 * Recupero intelligente quando la prima ricerca non restituisce nulla.
 * Pino non si ferma al primo zero: prova il concetto canonico, i termini
 * semantici alternativi e, quando ha senso, la superficie negozi per capire
 * dove reperire ciò che l'utente sta cercando.
 */
async function recuperaAlternativeSemantiche(
  domanda: string,
  storico: MessaggioAssistente[],
  analisi: PinoIntentAnalysis,
  memoria: Awaited<ReturnType<typeof recuperaMemoria>>,
  semanticaIniziale?: PinoSemanticPlan,
  comprensione?: PinoUnderstanding,
  maxInvocazioni: number = 3
): Promise<{
  negozi: NegozioRicerca[];
  prodotti: ProdottoRicerca[];
  piano: PinoSemanticPlan | undefined;
  descrizione: string | null;
}> {
  // Nessuna invocazione residua: non avviare né planner né retrieval.
  if (maxInvocazioni <= 0) {
    return { negozi: [], prodotti: [], piano: semanticaIniziale, descrizione: null };
  }
  const pianoInterpretato =
    semanticaIniziale ??
    (await interpretaRichiestaPino(domanda, storico, analisi, memoria));
  // Una richiesta alimentare esplicita resta sulla superficie prodotti anche
  // durante il recupero di secondo livello: non deve degradare a negozi.
  const piano = pianoInterpretato && isExplicitFoodProductRequest(domanda)
    ? { ...pianoInterpretato, surface: "products" as const }
    : pianoInterpretato;

  if (!piano || piano.confidence === "bassa" || !piano.query) {
    return { negozi: [], prodotti: [], piano, descrizione: null };
  }

  const esclusioni = piano.exclusions.length ? piano.exclusions : undefined;
  // Limiti vincolanti condivisi con la ricerca principale: il recupero non è
  // un percorso alternativo che aggira il budget esplicito.
  const baseParams: ToolParams = {
    ...parametriRecuperoPino(piano, comprensione),
    limit: 8,
  };

  const candidati = Array.from(
    new Set(
      [piano.query, ...piano.terms]
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length >= 2)
    )
  ).slice(0, 5);
  const prodottiTrovati: ProdottoRicerca[] = [];
  const negoziTrovati: NegozioRicerca[] = [];
  // S5.1-C — Il recupero semantico consuma solo le invocazioni residue del
  // budget globale (3 meno quelle già eseguite). Niente più 5+3 chiamate.
  let residue = Math.max(0, Math.min(MASSIMO_INVOCAZIONI_PINO, Math.floor(maxInvocazioni)));

  // Prima allarga il concetto sullo stesso tipo di superficie.
  if (piano.surface === "products" || piano.surface === "both") {
    for (const q of candidati) {
      if (residue <= 0) break;
      residue -= 1;
      const trovati = filtraProdottiRecuperoPino(
        await searchProducts(q, { ...baseParams, query: q }),
        baseParams
      );
      for (const p of trovati) {
        if (!prodottiTrovati.some((x) => x.id === p.id)) prodottiTrovati.push(p);
      }
      if (prodottiTrovati.length >= 8) break;
    }
  }

  // Se l'utente sta cercando dove reperire qualcosa, cerca anche attività
  // pertinenti. Non viene presentato come prodotto trovato: è un'alternativa
  // concreta e trasparente.
  if (
    (piano.surface === "stores" || piano.surface === "both" || analisi.intent === "product") &&
    negoziTrovati.length < 6 &&
    residue > 0
  ) {
    for (const q of candidati.slice(0, 3)) {
      if (residue <= 0) break;
      residue -= 1;
      const trovati = await searchStores(q, {
        citta: piano.city ?? undefined,
        esclusioni,
        apertiOra: piano.openNow || undefined,
        limit: 6,
      });
      for (const n of trovati) {
        if (!negoziTrovati.some((x) => x.id === n.id)) negoziTrovati.push(n);
      }
      if (negoziTrovati.length >= 6) break;
    }
  }

  if (prodottiTrovati.length === 0 && negoziTrovati.length === 0) {
    return {
      negozi: [],
      prodotti: [],
      piano,
      descrizione: null,
    };
  }

  const concetto = piano.query;
  const inglese = rilevaLinguaConversazionePino(storico) === "en";
  const descrizione =
    prodottiTrovati.length > 0
      ? (inglese
          ? `I didn't find an exact match for "${domanda}", so I broadened the search to "${concetto}" and related variants.`
          : `Non ho trovato una corrispondenza esatta per "${domanda}", quindi ho allargato la ricerca al concetto "${concetto}" e alle sue varianti.`)
      : (inglese
          ? `I didn't find the exact product for "${domanda}", but I found relevant businesses that may carry it.`
          : `Non ho trovato il prodotto esatto per "${domanda}", ma ho trovato attività pertinenti dove potrebbe essere reperito.`);

  return {
    negozi: negoziTrovati.slice(0, 8),
    prodotti: prodottiTrovati.slice(0, 10),
    piano,
    descrizione,
  };
}

// ─── Risposte deterministiche per dati sensibili al falso positivo ───────────
// Meteo e stato farmacie non devono mai essere "interpretati" da Groq:
// una volta recuperati i dati, la risposta viene composta qui usando soltanto
// ciò che la fonte ha realmente restituito. Questo elimina le allucinazioni
// anche quando il modello finale sarebbe tentato di completare i buchi.

function descrizioneMeteoInglese(descrizione: string): string {
  return String(descrizione ?? "").toLowerCase()
    .replace(/parzialmente nuvoloso/g, "partly cloudy")
    .replace(/poco nuvoloso/g, "mostly clear")
    .replace(/pioggia moderata/g, "moderate rain")
    .replace(/pioggia leggera|pioviggine/g, "light rain")
    .replace(/pioggia intensa/g, "heavy rain")
    .replace(/temporale/g, "thunderstorm")
    .replace(/neve/g, "snow")
    .replace(/nuvoloso/g, "cloudy")
    .replace(/coperto/g, "overcast")
    .replace(/sereno/g, "clear")
    .replace(/pioggia/g, "rain");
}

export function rispostaMeteoDeterministica(
  meteo: Awaited<ReturnType<typeof getWeatherCastrovillari>>,
  lingua: "it" | "en" = "it"
): string {
  const inglese = lingua === "en";
  if (!meteo) {
    return inglese
      ? "I can't verify the weather in Castrovillari right now. I won't make up a forecast — please try again shortly."
      : "Al momento non riesco a verificare il meteo di Castrovillari. Non ti do una previsione inventata: riprova tra poco.";
  }

  const oggiPioggia = meteo.oggi.probabilitaPioggia != null
    ? (inglese ? ", chance of rain " : ", probabilità di pioggia ") + meteo.oggi.probabilitaPioggia + "%"
    : "";
  const domaniPioggia = meteo.domani.probabilitaPioggia != null
    ? (inglese ? ", chance of rain " : ", probabilità di pioggia ") + meteo.domani.probabilitaPioggia + "%"
    : "";

  if (inglese) {
    return "In Castrovillari it is currently " + meteo.temperatura + "°C, " +
      descrizioneMeteoInglese(meteo.descrizione) + ", with a feels-like temperature of " +
      meteo.temperaturaPercepita + "°C and wind at " + meteo.ventoKmh + " km/h. " +
      "Today: " + meteo.oggi.minima + "° / " + meteo.oggi.massima + "°" + oggiPioggia + ". " +
      "Tomorrow: " + descrizioneMeteoInglese(meteo.domani.descrizione) + ", " +
      meteo.domani.minima + "° / " + meteo.domani.massima + "°" + domaniPioggia + ". " +
      "Data updated at " + meteo.aggiornato + ".";
  }

  return (
    "A Castrovillari ora ci sono " + meteo.temperatura + "°C, " +
    meteo.descrizione.toLowerCase() + ", con temperatura percepita di " +
    meteo.temperaturaPercepita + "°C e vento a " + meteo.ventoKmh + " km/h. " +
    "Oggi: " + meteo.oggi.minima + "° / " + meteo.oggi.massima + "°" +
    oggiPioggia + ". " +
    "Domani: " + meteo.domani.minima + "° / " + meteo.domani.massima + "°, " +
    meteo.domani.descrizione.toLowerCase() + domaniPioggia + ". " +
    "Dati aggiornati alle " + meteo.aggiornato + "."
  );
}

export function rispostaFarmacieDeterministica(
  farmacie: Awaited<ReturnType<typeof searchPharmacies>>,
  statoRichiesto: ToolParams["stato"] = "turno",
  motivo?: string,
  lingua: "it" | "en" = "it",
  opzioni: { consiglioFarmaco?: boolean } = {}
): string {
  const inglese = lingua === "en";
  const notaSicurezza = opzioni.consiglioFarmaco
    ? (inglese
        ? "I can't recommend a medicine or a dose. Ask a pharmacist or your doctor, especially if symptoms persist or you take other medicines."
        : "Non posso consigliarti un farmaco né una dose: chiedi a un farmacista o al tuo medico, soprattutto se i sintomi persistono o assumi altri medicinali.")
    : "";
  const conNotaSicurezza = (testo: string) =>
    notaSicurezza ? `${notaSicurezza}\n\n${testo}` : testo;
  const turnoTradotto = (turno: string | null | undefined) =>
    turno ? (inglese ? "on duty: " + turno : turno) : null;
  // Prova del turno condivisa con il tool: la fonte può dichiarare "TURNO"
  // senza la riga "Turno*:".
  const diTurno = farmacie.filter(inTurnoFarmacia);
  const dettagliTurno = (f: (typeof farmacie)[number]) =>
    f.turno
      ? turnoTradotto(f.turno)
      : f.apertura
        ? (inglese ? "on duty today, hours: " : "di turno oggi, orari: ") + f.apertura
        : (inglese ? "on duty today" : "di turno oggi");

  if (statoRichiesto === "aperte") {
    const aperte = farmacie.filter((f) => f.stato === "aperta").slice(0, 5);
    if (aperte.length === 0) {
      // La fonte non distingue lo stato "aperta" dal turno: le farmacie di
      // turno sono comunque a disposizione, ma vanno dette come tali.
      const disponibili = diTurno.slice(0, 3);
      if (disponibili.length > 0) {
        const elenco = disponibili
          .map((f) => {
            const dettagli = [
              dettagliTurno(f),
              f.indirizzo ? f.indirizzo : null,
              f.telefono ? "tel. " + f.telefono : null,
            ].filter(Boolean).join(" — ");
            return "- **" + f.nome + "**" + (dettagli ? " — " + dettagli : "");
          })
          .join("\n");
        return conNotaSicurezza(inglese
          ? "The available data doesn't mark any pharmacy as open right now, but these are on duty:\n" + elenco
          : "I dati di oggi non segnano nessuna farmacia come APERTA in questo momento, ma risultano di turno:\n" + elenco);
      }
      return conNotaSicurezza(inglese
        ? "I can't verify any pharmacy as currently open in the available Castrovillari data. I won't list a pharmacy as open without confirmation."
        : "Al momento non risulta alcuna farmacia con stato APERTA verificato nei dati disponibili per Castrovillari. Non ti indico farmacie non verificate come aperte.");
    }

    const elenco = aperte.map((f) => {
      const dettagli = [
        f.indirizzo ? f.indirizzo : null,
        f.telefono ? "tel. " + f.telefono : null,
        f.apertura ? (inglese ? "hours: " : "orari: ") + f.apertura : null,
      ].filter(Boolean).join(" — ");
      return "- **" + f.nome + "**" + (dettagli ? " — " + dettagli : "");
    }).join("\n");

    return conNotaSicurezza(inglese
      ? "Based on today's verified data, these pharmacies are listed as open:\n" + elenco
      : "Dai dati verificati di oggi risultano aperte:\n" + elenco);
  }

  if (statoRichiesto === "tutte") {
    if (farmacie.length === 0) {
      return conNotaSicurezza(inglese
        ? "I don't currently have verified pharmacy information for Castrovillari."
        : "Al momento non ho dati verificati sulle farmacie di Castrovillari.");
    }

    const etichettaStato = (f: (typeof farmacie)[number]) =>
      inTurnoFarmacia(f)
        ? (inglese ? "ON DUTY" : "DI TURNO")
        : f.stato === "aperta"
          ? (inglese ? "OPEN" : "APERTA")
          : f.stato === "chiusa"
            ? (inglese ? "CLOSED" : "CHIUSA")
            : (inglese ? "NOT VERIFIED" : "NON VERIFICATA");
    const riga = (f: (typeof farmacie)[number], etichetta: string | null) => {
      const dettagli = [
        f.indirizzo ? f.indirizzo : null,
        etichetta === null ? dettagliTurno(f) : turnoTradotto(f.turno),
        f.telefono ? "tel. " + f.telefono : null,
      ].filter(Boolean).join(" — ");
      return "- **" + f.nome + "**" + (etichetta ? " — " + etichetta : "") +
        (dettagli ? " — " + dettagli : "");
    };

    // La farmacia di turno va sempre in testa: chi chiede "farmacia" senza
    // specificare lo stato deve vedere subito quella aperta adesso per il turno,
    // poi le altre. Prima l'ordine dipendeva solo da come arrivava la fonte.
    const inTurno = diTurno.slice(0, 3);
    const altre = farmacie.filter((f) => !inTurnoFarmacia(f)).slice(0, 8);
    const blocchi: string[] = [];
    if (inTurno.length > 0) {
      blocchi.push(
        (inglese ? "On duty today:\n" : "Di turno oggi:\n") +
          inTurno.map((f) => riga(f, null)).join("\n")
      );
    }
    if (altre.length > 0) {
      const titolo = inglese
        ? (inTurno.length > 0
            ? "Other pharmacies with available information:\n"
            : "Pharmacies with available information:\n")
        : (inTurno.length > 0
            ? "Altre farmacie per cui ho dati disponibili:\n"
            : "Farmacie per cui ho dati disponibili:\n");
      blocchi.push(titolo + altre.map((f) => riga(f, etichettaStato(f))).join("\n"));
    }
    return conNotaSicurezza(blocchi.join("\n\n"));
  }

  const turno = diTurno.slice(0, 3);
  if (turno.length === 0) {
    const prefisso = motivo ? (inglese ? "For " : "Per ") + motivo + ", " : "";
    return conNotaSicurezza(inglese
      ? prefisso + "no on-duty pharmacy is currently verified in the available Castrovillari data. I won't provide an unverified name."
      : prefisso + "al momento non risulta alcuna farmacia di turno verificata nei dati disponibili per Castrovillari. Non ti indico un nome non verificato, per evitare un falso positivo.");
  }

  const elenco = turno.map((f) => {
    const dettagli = [
      dettagliTurno(f),
      f.indirizzo ? f.indirizzo : null,
      f.telefono ? "tel. " + f.telefono : null,
    ].filter(Boolean).join(" — ");
    return "- **" + f.nome + "**" + (dettagli ? " — " + dettagli : "");
  }).join("\n");

  const prefisso = motivo
    ? (inglese ? "For " : "Per ") + motivo + (inglese
      ? ", you can contact an on-duty pharmacy. Today's verified data shows:\n"
      : ", puoi rivolgerti a una farmacia di turno. Dai dati verificati di oggi risulta:\n")
    : (inglese ? "Today's verified data shows these on-duty pharmacies:\n" : "Dai dati verificati di oggi risulta:\n");

  return conNotaSicurezza(prefisso + elenco);
}

// ─── Guida Attrazioni: intento di visita e pertinenza ──────────────────────
//
// S4.8 — Una richiesta di un luogo (museo, monumento, castello...) non è una
// ricerca commerciale. Se la guida Attrazioni non ha un risultato pertinente,
// Pino lo dichiara e si ferma: non deve proporre prodotti o negozi casuali né
// affermare che il luogo non esista in città.

// Le regex del routing (eventi, guida, contesto d'acquisto) e la tabella che
// le ordina vivono in `routing-policy.ts`: qui non esiste più una seconda
// sequenza di decisioni da tenere allineata.

// Parole di raccordo e categorie generiche di luogo: non identificano un
// risultato specifico della guida, quindi non vengono usate per scartare.
const TERMINI_NEUTRI_GUIDA_PINO = new Set([
  "dove","cosa","quali","quale","chi","come","quando","perche","posso","potrei",
  "vorrei","voglio","cerco","cercando","serve","servono","bisogno","sono","anche",
  "solo","questo","questa","questi","queste","quel","quella","quei","quelle",
  "il","lo","la","i","gli","le","un","uno","una","e","ed","o","di","da",
  "del","della","dei","degli","delle","al","alla","ai","agli","alle","dal",
  "dalla","dai","dagli","dalle","nel","nella","nei","negli","nelle","su","sul",
  "sulla","per","con","senza","non","che","si","mi","ho","piu","c","ci",
  "dell","dello","all","allo","nell","nello","sull","sullo","dall","dallo",
  "visitare","visit","visiting","visita","visite","vedere","see","seeing","trova","trovare","cerca","cercare","fammi","elenca","show",
  "guardare","consigli","consigliami","mostrami",
  "what","can","i","the","a","an","any","there","some","me","you","we","do",
  "is","are","of","to","in","on","at","near","around","for","with","and","or",
  "about","my","should","best","where","how","which","this","that","these",
  "those","have","has","it","information","info","looking","find","things","places",
  "museo","musei","museum","museums","monumento","monumenti","monument","monuments",
  "attrazione","attrazioni","attraction","attractions","palazzo","palazzi","palace",
  "palaces","castello","castelli","castle","castles","chiesa","chiese","church",
  "churches","teatro","teatri","theatre","theatres","theater","theaters","biblioteca",
  "biblioteche","library","libraries","archivio","archivi","archive","archives","borgo",
  "borghi","village","villages","dintorni","surroundings","centro","storico","storica",
  "historic","historical","centre","center","festival","festivals","mostra","mostre",
  "exhibition","exhibitions","parco","parchi","park","parks","itinerario","itinerary",
  "turismo","tourism","turistico","turistica","tourist","archeologico","archeologica",
  "archeologici","archaeological","cultura","culture","arte","art","sito","siti",
  "site","sites","evento","eventi","event","events","luogo","luoghi","place",
  "castrovillari",
]);

// S4.8.1 — La ricerca della guida è lessicale e indicizzata su termini
// italiani. I plurali inglesi (museums, monuments, churches, castles, parks)
// non producevano alcun punteggio e la richiesta finiva nel messaggio di
// assenza. Qui le categorie inglesi vengono ricondotte ai termini già presenti
// nel catalogo, senza toccare nomi propri e qualificatori specifici.
const CATEGORIE_GUIDA_EN_IT: ReadonlyArray<readonly [RegExp, string]> = [
  [/\barchaeological\s+sites?\b/gi, "archeologico"],
  [/\bhistorical\s+sites?\b/gi, "monumenti"],
  [/\bhistorical\s+monuments?\b/gi, "monumenti"],
  [/\bmuseums?\b/gi, "museo"],
  [/\bmonuments?\b/gi, "monumenti"],
  [/\bchurches\b|\bchurch\b/gi, "chiesa"],
  [/\bcastles\b|\bcastle\b/gi, "castello"],
  [/\btheat(?:re|er)s?\b/gi, "teatro"],
  [/\bparks?\b/gi, "parco"],
];

export function espandiCategorieGuidaPino(query: string): string {
  return CATEGORIE_GUIDA_EN_IT.reduce(
    (testo, [categoria, termineItaliano]) => testo.replace(categoria, termineItaliano),
    String(query ?? "")
  );
}

// Parole che compaiono nelle descrizioni della guida ma non identificano un
// luogo: «tempo», «stato» o «storia» non devono far sopravvivere un risultato
// (per esempio il Castello Aragonese per la parola «tempo» nella descrizione).
const PAROLE_GENERICHE_GUIDA_PINO = new Set([
  "tempo", "stato", "storia", "storie", "orario", "orari",
  "apertura", "chiusura", "prezzo", "prezzi", "informazioni",
]);

function terminiCandidatiGuidaPino(query: string): string[] {
  return normalizza(String(query ?? ""))
    .split(/[^a-z0-9]+/)
    .filter((termine) => termine.length >= 3 && !TERMINI_NEUTRI_GUIDA_PINO.has(termine));
}

function terminiSpecificiGuidaPino(query: string): string[] {
  return terminiCandidatiGuidaPino(query).filter(
    (termine) => !PAROLE_GENERICHE_GUIDA_PINO.has(termine)
  );
}

const RE_NOTIZIE_PINO =
  /\b(?:notizie?|news|rassegna stampa|rassegna|ultim['’]?ora|ultime notizie)\b/;
// «articoli per il teatro» è una ricerca di prodotto, non un contenuto
// editoriale: la parola "articoli" da sola non basta. Accettiamo solo la forma
// secca o quella con un complemento di tema ("articoli sul Pollino").
const RE_CONTENUTI_PINO =
  /\b(?:contenut[oi]|approfondiment[oi]|editorial[ei]|blog)\b|\barticol[oi]\s+(?:su|sul|sulla|sui|sugli|sulle|di|del|della|dei|degli|delle|riguardo|about)\b|^articol[oi]$/;

export function richiestaNotiziePino(query: string): boolean {
  return RE_NOTIZIE_PINO.test(String(query ?? "").toLocaleLowerCase("it-IT"));
}

/**
 * Domande sulle filiere ("Parlami di filiera", "Esplora le filiere calabresi")
 * vanno al catalogo delle 10 filiere, mai alle notizie, salvo che chiedano
 * esplicitamente notizie/novità/articoli.
 */
export function richiestaFilierePino(query: string): boolean {
  const q = String(query ?? "").toLocaleLowerCase("it-IT");
  return /\bfilier[ae]\b/.test(q) && !RE_NOTIZIE_PINO.test(q);
}

export function richiestaContenutiEditorialiPino(query: string): boolean {
  return RE_CONTENUTI_PINO.test(String(query ?? "").toLocaleLowerCase("it-IT"));
}

/**
 * Notizie e contenuti editoriali non sono luoghi: senza questa guardia
 * «articoli sul Pollino» finirebbe nella guida Attrazioni per il toponimo.
 */
export function richiestaEditorialePino(query: string): boolean {
  return richiestaNotiziePino(query) || richiestaContenutiEditorialiPino(query);
}

const RE_OFFERTE_PINO =
  /\bofferte\b|\bpromozion|\bsconti?\b|\bsaldo\b|\bsaldi\b|\boffers?\b|\bdeals?\b|\bdiscounts?\b|\bsales?\b/;
const RE_EVENTI_PINO =
  /\beventi?\b|weekend|fine settimana|manifestazion|in programma|cosa c'è|cosa c'e|cosa succede|\bmostra\b|\bconcerto\b|\bfiera\b|\bevents?\b|what'?s on|what is on|\bconcerts?\b|\bfestivals?\b|\bexhibitions?\b/;

/**
 * Dopo aver riconosciuto offerte/eventi, isola il soggetto reale:
 * «offerte del Panificio Zini» → «panificio zini», «eventi questo weekend» →
 * nessuna query (tutti gli eventi). Senza questa pulizia il tool cercherebbe
 * «offerte del panificio zini» e non troverebbe nessuna corrispondenza.
 */
export function queryOfferteEventiPino(
  query: string,
  superficie: "offerte" | "eventi"
): string | undefined {
  const espressione = superficie === "offerte" ? RE_OFFERTE_PINO : RE_EVENTI_PINO;
  const q = normalizza(String(query ?? ""))
    .replace(espressione, " ")
    .replace(
      /\b(?:questo|questa|questi|queste|oggi|domani|stasera|stamattina|weekend|fine settimana|prossim[oi]|this|next)\b/g,
      " "
    )
    .replace(
      /\b(?:di|del|dello|della|dei|degli|delle|da|dal|dallo|dalla|dai|dagli|dalle|presso|a|al|allo|alla|ai|agli|alle|in|nel|nello|nella|nei|negli|nelle|per|con|su|sul|sulla|sui|sugli|sulle)\b/g,
      " "
    )
    .replace(/\s+/g, " ")
    .trim();
  return q.length >= 2 ? q : undefined;
}

/**
 * Riconosce una richiesta di luogo/attrazione, escludendo acquisti ed eventi.
 * Il nome di un luogo del catalogo resta sempre una richiesta valida, ma un
 * toponimo da solo non basta: lo esclude `isAttractionNameQuery`.
 */
/**
 * Parole che non identificano un luogo: verbi e formule con cui si chiede
 * «cosa posso visitare». Servono a distinguere una domanda su un luogo preciso
 * («Castello Aragonese») da una domanda generica, che senza schede dei luoghi
 * non ha una risposta nel sito.
 */
const PAROLE_NON_LUOGO_PINO = new Set([
  "visitare", "vedere", "posso", "vorrei", "consigli", "consigliami",
  "posto", "posti", "luogo", "luoghi", "cose", "cosa", "quali", "quale",
  "dove", "anche", "qualche", "attrazioni", "attrazione", "storico",
  "storici", "visit", "visiting", "there", "what", "which", "where",
  "some", "about", "tell", "show", "please", "could", "would",
]);

function paroleLuogoPino(domanda: string): string[] {
  const parole = domanda.toLowerCase().match(/[a-zà-ù]{5,}/g) ?? [];
  return [...new Set(parole.filter((p) => !PAROLE_NON_LUOGO_PINO.has(p)))].slice(0, 6);
}

function testoContieneParola(
  fonte: { titolo: string; estratto: string },
  parola: string
): boolean {
  return `${fonte.titolo} ${fonte.estratto}`.toLowerCase().includes(parola);
}

export function richiestaGuidaAttrazioniPino(query: string): boolean {
  const testo = String(query ?? "");
  if (richiestaEditorialePino(testo)) return false;
  // Parchi e aree protette: la guida Attrazioni non è più una sezione del sito,
  // quindi «vorrei visitare un parco» deve usare i dati Territorio e non il
  // vecchio catalogo (che riconoscerebbe «parco» come nome di un'attrazione).
  if (richiestaParchiPino(testo)) return false;
  // Una domanda di cucina o di abbinamento vino su un alimento è Chef &
  // Sommelier, anche se il nome del prodotto coincide con un alias del
  // catalogo attrazioni (es. «cipolla bianca» dalla voce «Sapori locali»).
  if (richiestaCucinaPino(testo) || richiestaAbbinamentoVinoPino(testo)) return false;
  // Decisione unica e ordinata in `routing-policy.ts`: cinema, acquisto ed
  // eventi vincono sull'intento turistico, esattamente come prima, ma la
  // sequenza non vive più qui.
  const decisione = decidiDominioPino(testo);
  if (decisione && decisione.dominio !== "attrazioni") return false;
  // Il nome di un luogo del catalogo resta sempre una richiesta valida.
  if (isAttractionNameQuery(testo)) return true;
  return decisione?.dominio === "attrazioni";
}

/** Risposta condivisa per i risultati della guida Attrazioni. */
export function rispostaGuidaAttrazioniTrovatePino(
  luoghi: ReturnType<typeof searchAttractions>,
  lingua: "it" | "en" = "it"
): string {
  const inglese = lingua === "en";
  const elenco = luoghi
    .map((luogo) => {
      const maps =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(luogo.queryMaps);
      return `- **${luogo.nome}** — ${luogo.tipo}. ${luogo.descrizione} [${inglese ? "Open in Google Maps" : "Apri su Google Maps"}](${maps})${luogo.url ? ` · [${inglese ? "Official source / website" : "Fonte / sito di riferimento"}](${luogo.url})` : ""}`;
    })
    .join("\n");
  return inglese
    ? `I searched Radici Calabria's Attractions guide. Here are the most relevant results:\n\n${elenco}\n\nFor opening hours, availability and event dates, always check the latest official sources.`
    : `Ho cercato nella guida Attrazioni di Radici Calabria. Ecco i risultati più pertinenti:\n\n${elenco}\n\nPer orari, aperture e date degli eventi, verifica sempre le fonti ufficiali aggiornate.`;
}

// «Festival», «fest» e «sagra» sono eventi anche nella guida statica: se il
// catalogo eventi non ha nulla, la guida resta una fonte valida da consultare.
const RE_FESTIVAL_GUIDA_PINO = /\b(?:festival|fest|sagra|sagre)\b/i;
const TERMINI_GENERICI_FESTIVAL_PINO = new Set([
  "festival", "festivals", "fest", "sagra", "sagre",
  "evento", "eventi", "event", "events",
  "voglio", "vorrei", "andare", "go", "going", "to", "the",
  "a", "al", "allo", "alla", "un", "uno", "una",
  "di", "del", "della", "dei", "degli", "delle",
  "in", "il", "lo", "la", "i", "gli", "le",
  "che", "posso", "potrei", "mi", "piacerebbe",
]);

/**
 * Festival presenti nella guida Attrazioni. Per una richiesta generica
 * («un festival») restituisce le rassegne; se la richiesta nomina un festival
 * specifico, conserva solo i risultati che condividono quel termine.
 */
function luoghiFestivalGuidaPino(query: string): ReturnType<typeof searchAttractions> {
  const eventi = searchAttractions(query, 10).filter(
    (luogo) => luogo.tipo === "Eventi e festival"
  );
  if (eventi.length === 0) return [];
  const termini = normalizza(query)
    .split(/[^a-z0-9]+/)
    .filter((termine) => termine.length >= 3 && !TERMINI_GENERICI_FESTIVAL_PINO.has(termine));
  if (termini.length === 0) return eventi.slice(0, 6);
  const pertinenti = eventi.filter((luogo) => {
    const campi = normalizza(
      [luogo.nome, luogo.descrizione, ...luogo.alias].join(" ")
    );
    return termini.some((termine) => campi.includes(termine));
  });
  return (pertinenti.length > 0 ? pertinenti : eventi).slice(0, 6);
}

/**
 * Mantiene solo i luoghi che condividono un termine specifico con la richiesta.
 * Le domande ampie («cosa posso visitare?», «ci sono monumenti?») non hanno
 * termini specifici e conservano l'elenco completo della guida.
 */
export function filtraLuoghiPertinentiGuidaPino(
  query: string,
  luoghi: ReturnType<typeof searchAttractions>
): ReturnType<typeof searchAttractions> {
  // Nessun termine oltre alle parole di raccordo: richiesta ampia, la guida
  // resta completa. Se invece l'unico termine è generico («tempo», «stato»,
  // «storia»), nessun luogo è identificato: non si ripiega sull'elenco intero.
  const candidati = terminiCandidatiGuidaPino(query);
  if (candidati.length === 0) return luoghi;
  const specifici = terminiSpecificiGuidaPino(query);
  if (specifici.length === 0) return [];

  return luoghi.filter((luogo) => {
    // Solo i campi identitari: una parola della descrizione (o della query
    // Google Maps, che ripete il nome della città) non rende pertinente un
    // luogo. Così «tempo», «stato» e «storia» non identificano da sole nulla.
    const campi = normalizza(
      [luogo.nome, luogo.tipo, ...luogo.alias].join(" ")
    ).split(/[^a-z0-9]+/);
    return specifici.some((termine) =>
      campi.some((campo) => {
        if (campo === termine) return true;
        if (termine.length < 4 || campo.length < 4) return false;
        return campo.slice(0, 4) === termine.slice(0, 4);
      })
    );
  });
}

// ─── S5.1: limite globale delle invocazioni tool ────────────────────────────
//
// Il vincolo architetturale è: massimo 3 invocazioni tool per richiesta.
// Una singola invocazione può eseguire internamente più query di retrieval
// previste dal proprio contratto (es. i gruppi di categorie regalo), mentre
// ogni voce di `invocazioni` qui rappresenta una chiamata tool distinta.

export const MASSIMO_INVOCAZIONI_PINO = 3;

// S5.2.1 — Soggetti che non identificano un articolo: non possono diventare
// una query di riserva ("prodotto", "regalo", "articolo"...).
const SOGGETTI_GENERICI_RISERVA_PINO = new Set([
  "prodotto", "prodotti", "regalo", "regali", "articolo", "articoli", "cosa",
  "cose", "oggetto", "oggetti", "idea", "idee", "qualcosa", "qualche", "altro",
  "altra", "product", "products", "gift", "gifts", "item", "items", "thing",
  "things", "something",
]);

/** Una query è utilizzabile se, dopo la normalizzazione, contiene un termine
 * che identifica un articolo (non solo parole generiche come "prodotto"). */
function queryRiservaUtilizzabilePino(query: unknown): boolean {
  const normalizzata = normalizzaQueryCatalogo(String(query ?? "")).trim();
  if (!normalizzata) return false;
  const token = normalizzata.split(/[^a-z0-9]+/).filter(Boolean);
  return token.some((voce) => !SOGGETTI_GENERICI_RISERVA_PINO.has(voce));
}

/** Soggetto specifico utilizzabile come query di riserva, oppure null. */
export function soggettoRiservaPino(soggetto: string): string | null {
  const riserva = normalizzaQueryCatalogo(String(soggetto ?? "")).trim();
  if (!riserva || riserva.length < 3) return null;
  const token = riserva.split(/[^a-z0-9]+/).filter(Boolean);
  if (token.length === 0) return null;
  if (token.every((voce) => SOGGETTI_GENERICI_RISERVA_PINO.has(voce))) return null;
  return riserva;
}

/**
 * S5.2.1 — Usa il soggetto del contratto SOLO per riempire una query vuota o
 * inutilizzabile su invocazioni già esistenti. Non crea nuove invocazioni,
 * non sovrascrive query valide e non tocca i parametri di vincolo (budget,
 * esclusioni, colori, materiali, città), che vengono conservati.
 */
export function applicaQueryRiservaPino(
  invocazioni: ToolInvocation[],
  comprensione?: PinoUnderstanding
): ToolInvocation[] {
  const elenco = Array.isArray(invocazioni) ? invocazioni : [];
  const riserva = soggettoRiservaPino(comprensione?.soggetto ?? "");
  if (!riserva) return elenco;
  return elenco.map((invocazione) => {
    if (
      invocazione.tool !== "searchProducts" &&
      invocazione.tool !== "searchStores" &&
      invocazione.tool !== "searchAll"
    ) {
      return invocazione;
    }
    const params = invocazione.params ?? {};
    if (queryRiservaUtilizzabilePino(params.query)) return invocazione;
    // Un criterio esplicito già utilizzabile non richiede la riserva.
    if (
      params.termini?.length ||
      params.categoria?.trim() ||
      params.tipo?.trim() ||
      params.servizio?.trim()
    ) {
      return invocazione;
    }
    return { ...invocazione, params: { ...params, query: riserva } };
  });
}

/**
 * S5.2.1 — Nota onesta per gli attributi che il catalogo non permette di
 * verificare (destinatario, età, taglia, provenienza, artigianalità). Non
 * dichiara idoneità o conformità e non esclude risultati.
 */
export function notaContestoAttributiPino(
  comprensione?: PinoUnderstanding,
  lingua: "it" | "en" = "it"
): string | null {
  if (!comprensione) return null;
  const attributi = comprensione.attributi;
  const vociIt: string[] = [];
  const vociEn: string[] = [];
  if (attributi.destinatario) {
    vociIt.push(`destinatario (${attributi.destinatario})`);
    vociEn.push(`recipient (${attributi.destinatario})`);
  }
  if (attributi.eta != null) {
    vociIt.push(`età (${attributi.eta} anni)`);
    vociEn.push(`age (${attributi.eta})`);
  }
  if (attributi.taglie.length > 0) {
    vociIt.push(`taglia (${attributi.taglie.join(", ")})`);
    vociEn.push(`size (${attributi.taglie.join(", ")})`);
  }
  if (attributi.provenienza.length > 0) {
    vociIt.push(`provenienza (${attributi.provenienza.join(", ")})`);
    vociEn.push(`origin (${attributi.provenienza.join(", ")})`);
  }
  if (attributi.altri.includes("artigianale")) {
    vociIt.push("artigianalità");
    vociEn.push("handmade production");
  }
  if (vociIt.length === 0) return null;
  return lingua === "en"
    ? `Note: the Radici Calabria catalogue has no verifiable data on ${vociEn.join(", ")}. These results are not presented as meeting those criteria.`
    : `Nota: il catalogo Radici Calabria non dispone di dati verificabili su ${vociIt.join(", ")}. I risultati non sono presentati come conformi a questi criteri.`;
}

/**
 * Riduce una lista di invocazioni al massimo consentito, preservando la
 * varietà delle superfici: prima la prima occorrenza di ogni tool, poi le
 * restanti nell'ordine originale. Non altera i parametri né i gate.
 */
export function limitaInvocazioniPino(
  invocazioni: ToolInvocation[],
  massimo: number = MASSIMO_INVOCAZIONI_PINO
): ToolInvocation[] {
  const limite = Number.isFinite(massimo)
    ? Math.max(0, Math.floor(Number(massimo)))
    : MASSIMO_INVOCAZIONI_PINO;
  const elenco = Array.isArray(invocazioni) ? invocazioni : [];
  if (elenco.length <= limite) return elenco;

  const scelte: ToolInvocation[] = [];
  const visti = new Set<string>();
  for (const invocazione of elenco) {
    if (scelte.length >= limite) break;
    const nome = String(invocazione?.tool ?? "");
    if (!nome || visti.has(nome)) continue;
    visti.add(nome);
    scelte.push(invocazione);
  }
  for (const invocazione of elenco) {
    if (scelte.length >= limite) break;
    if (scelte.includes(invocazione)) continue;
    scelte.push(invocazione);
  }
  return scelte;
}

/** Invocazioni ancora disponibili per il recupero semantico entro il limite. */
export function budgetInvocazioniRecuperoPino(usate: number): number {
  const numero = Number.isFinite(usate) ? Math.max(0, Math.floor(Number(usate))) : 0;
  return Math.max(0, MASSIMO_INVOCAZIONI_PINO - numero);
}

/**
 * S5.1-B — Fan-out regalo in 3 invocazioni tool, non 12.
 *
 * Le 12 categorie restano tutte coperte: vengono divise in 3 gruppi e ogni
 * gruppo è una singola invocazione `searchGiftCategories`, che esegue le
 * ricerche di categoria al proprio interno. Budget, esclusioni, città e
 * attributi viaggiano nei parametri e restano applicati dai tool.
 */
export function invocazioniRegaloPino(
  maxPrice?: number | null,
  extra: ToolParams = {},
  destinatario?: string | null
): ToolInvocation[] {
  // L'ordine cambia con il destinatario; l'insieme delle categorie resta lo
  // stesso, così nessuna area del catalogo viene esclusa a priori.
  const categorie = ordinaCategorieRegaloPino(destinatario);
  if (categorie.length === 0) return [];
  const gruppi = Math.min(MASSIMO_INVOCAZIONI_PINO, categorie.length);
  const dimensione = Math.ceil(categorie.length / gruppi);
  const invocazioni: ToolInvocation[] = [];
  for (let indice = 0; indice < categorie.length; indice += dimensione) {
    const termini = categorie.slice(indice, indice + dimensione);
    if (termini.length === 0) continue;
    invocazioni.push({
      tool: "searchGiftCategories",
      params: {
        ...extra,
        termini,
        limit: 3,
        ...(maxPrice != null && Number.isFinite(Number(maxPrice))
          ? { maxPrice: Number(maxPrice) }
          : {}),
      },
    });
  }
  return invocazioni.slice(0, MASSIMO_INVOCAZIONI_PINO);
}

// ─── Turno: correzioni apprese e bisogni senza risultati ─────────────────────
// Erano due blocchi di ~40 righe dentro `chatConAssistente`, con stato locale
// (`storico`, `negozi`, `notaBisogno`). Qui hanno un contratto esplicito e si
// possono verificare da soli; la sequenza della pipeline resta invariata.

/**
 * Applica al turno la correzione dell'utente, se presente.
 *
 * 1. Il messaggio corrente è una correzione ("no, intendevo un panino"): si
 *    salva in memoria e si sostituisce la domanda con il contenuto corretto.
 * 2. La domanda ripete una correzione già appresa: si riapplica prima di
 *    interpretare, così il difetto non si ripete.
 *
 * Restituisce la correzione rilevata nel turno (per la presa d'atto in
 * risposta), oppure null.
 */
async function risolviCorrezioneTurnoPino(
  storico: MessaggioAssistente[]
): Promise<(CorrezioneRilevataPino & { domandaCorretta: string }) | null> {
  const correzione = rilevaCorrezionePino(storico);
  if (correzione) {
    void registraCorrezionePino(correzione);
    const domandaCorretta =
      correzione.tipo === "altro"
        ? `${correzione.domandaPrecedente} ${correzione.correzione}`
        : correzione.correzione;
    // La domanda dell'utente resta intatta nello storico: la correzione viaggia
    // come contesto di sistema (vedi `chatConAssistente`).
    return { ...correzione, domandaCorretta };
  }

  const ultimaUtente = [...storico].reverse().find((m) => m.role === "user");
  const parole = ultimaUtente?.content.trim().split(/\s+/).length ?? 0;
  if (
    ultimaUtente &&
    parole > 0 &&
    parole <= 6 &&
    !rispostaIdentitaPino(ultimaUtente.content) &&
    !rispostaSalutoPino(ultimaUtente.content)
  ) {
    const apprese = await conTimeoutPino(correzioniAppresePino(ultimaUtente.content), 300, []);
    const corretta = applicaCorrezioniPino(ultimaUtente.content, apprese);
    if (corretta !== ultimaUtente.content) {
      // Non sovrascrive la domanda: la correzione appresa diventa contesto di sistema.
      console.info("[pino-correzioni] applicata", JSON.stringify({ corretta }));
      return {
        tipo: "altro",
        domandaPrecedente: ultimaUtente.content,
        correzione: corretta,
        domandaCorretta: corretta,
      };
    }
  }
  return null;
}

/**
 * Alternative pubblicate per un bisogno rimasto senza risultati.
 * Restituisce le vetrine e il testo che le introduce (null se non ce ne sono).
 */
async function cercaAlternativeBisognoPino(
  domanda: string,
  lingua: "it" | "en"
): Promise<{ negozi: NegozioRicerca[]; nota: string | null }> {
  const alternative = alternativeBisognoPino(domanda);
  if (!alternative) return { negozi: [], nota: null };

  const ricerche = await Promise.all(
    alternative.termini.map((termine) =>
      searchStores(termine, { limit: 8 }).catch(() => [] as NegozioRicerca[])
    )
  );
  const visti = new Set<string>();
  const attivita = ricerche.flat().filter((negozio) => {
    const chiave = String(
      (negozio as { slug?: string | null }).slug ?? negozio.nome
    );
    if (visti.has(chiave)) return false;
    visti.add(chiave);
    return true;
  });
  if (attivita.length === 0) return { negozi: [], nota: null };

  console.info(
    "[pino-bisogno-fallback]",
    JSON.stringify({
      bisogno: alternative.bisogno,
      attivita: attivita.length,
      termini: alternative.termini,
    })
  );
  return {
    negozi: attivita,
    nota: messaggioBisognoSenzaLocaliPino(lingua, alternative.bisogno),
  };
}

// ─── Orchestratore principale ────────────────────────────────────────────────

export type OpzioniChatPino = {
  /**
   * Contesto già verificato sul database (contesto dinamico lato server).
   * Viaggia nel system prompt, NON nel messaggio utente: il parser
   * deterministico (intento, refusi, soggetto) non deve leggerlo come parte
   * della domanda.
   */
  contestoDatabase?: string | null;
  /** Istante assoluto (Date.now()) oltre il quale le chiamate AI non partono. */
  deadlineMs?: number;
  /** Percorso relativo della pagina che l'utente sta guardando (es. /prodotto/slug). */
  currentPath?: string | null;
  /** Segnale di scadenza della route: interrompe le chiamate AI in corso. */
  signal?: AbortSignal;
  /** Lingua attiva del sito dichiarata dal client; se assente si rileva dal testo. */
  lingua?: "it" | "en" | null;
  /**
   * Lingua scelta dall'utente sul sito (fr/de/es inclusi). Il motore ragiona in
   * italiano: con questa lingua la domanda libera viene tradotta in italiano in
   * ingresso, mentre la risposta finale viene tradotta dalla route.
   */
  linguaRichiesta?: "it" | "en" | "fr" | "de" | "es" | "pl" | "cs" | "ro" | "vi" | "ko" | "pt" | "zh" | "th" | null;
};

/**
 * Etichette di vino calabrese trovate nel catalogo: un vitigno alla volta,
 * perché la ricerca con più termini in AND non trova le etichette (es.
 * «magliocco gaglioppo cirò»). I risultati si uniscono e si deduplicano.
 */
async function cercaEtichetteVinoPino(
  termini: readonly string[]
): Promise<Awaited<ReturnType<typeof searchProducts>>> {
  const etichette: Awaited<ReturnType<typeof searchProducts>> = [];
  for (const termine of termini.slice(0, 4)) {
    try {
      const trovate = await searchProducts(termine, { limit: 3 });
      for (const prodotto of trovate) {
        const giaPresente = etichette.some(
          (altro) =>
            altro.id === prodotto.id ||
            (prodotto.slug != null && altro.slug === prodotto.slug)
        );
        if (!giaPresente && vinoCalabreseCatalogoPino(prodotto.nome)) {
          etichette.push(prodotto);
        }
      }
    } catch (errore) {
      // Il catalogo non è indispensabile: ricette e vitigni restano validi.
      console.warn("[pino-sommelier] etichette non disponibili:", errore);
    }
  }
  return etichette;
}

export async function chatConAssistente(
  messages: MessaggioAssistente[],
  opzioni?: OpzioniChatPino
): Promise<RispostaAssistente> {
  const inizio = Date.now();
  // Il turno attuale resta sempre; i turni di un dominio incompatibile vengono
  // tolti dalla memoria del modello, così una ricetta non contamina una visita.
  const ultimoUtente = [...normalizzaMessaggi(messages)].reverse().find((m) => m.role === "user");
  // Ogni domanda libera in en/fr/de/es viene ricondotta all'italiano PRIMA di
  // qualsiasi decisione: il filtro di dominio, la correzione, la ricerca nel
  // catalogo, la ricetta, la stagionalità, RadiciScan e l'itinerario seguono
  // esattamente lo stesso percorso della chat in italiano. Le quattro chip blu
  // hanno già una formulazione italiana canonica e non passano dal modello.
  // La lingua richiesta resta quella del sito: la risposta finale viene
  // tradotta dalla route (`traduciEsito`).
  const linguaDomanda: "it" | "en" | "fr" | "de" | "es" | "pl" | "cs" | "ro" | "vi" | "ko" | "pt" | "zh" | "th" =
    opzioni?.linguaRichiesta ?? (opzioni?.lingua === "en" ? "en" : "it");
  const domandaUtente = ultimoUtente
    ? await traduciDomandaUtenteInItaliano(ultimoUtente.content, linguaDomanda)
    : "";
  // La domanda tradotta sostituisce il testo originale PRIMA del filtro di
  // dominio: il filtro confronta il dominio di ogni turno con quello corrente e
  // con la domanda ancora in francese avrebbe scartato il turno stesso (per
  // esempio «Je veux visiter Castrovillari» letto come gastronomia contro il
  // «turismo» della traduzione), lasciando la pipeline con una domanda vuota.
  const messaggiNormalizzati = normalizzaMessaggi(messages);
  const indiceUltimoUtente = (() => {
    for (let i = messaggiNormalizzati.length - 1; i >= 0; i--) {
      if (messaggiNormalizzati[i].role === "user") return i;
    }
    return -1;
  })();
  const messaggiTurno = messaggiNormalizzati.map((m, indice) =>
    indice === indiceUltimoUtente && domandaUtente
      ? { ...m, content: domandaUtente }
      : m
  );
  let storico = ultimoUtente
    ? filtraStoricoPerDominio(messaggiTurno, dominioPromptPino(domandaUtente))
    : messaggiTurno;

  // La correzione dell'utente (se c'è) viene applicata al turno prima di
  // qualsiasi interpretazione: vedi `risolviCorrezioneTurnoPino`.
  const correzioneUtente = await risolviCorrezioneTurnoPino(storico);

  const ultimo = storico[storico.length - 1];
  // Contesto dinamico: dati reali del database già verificati dalla rotta.
  const paginaCorrente = opzioni?.currentPath?.trim();
  const contestoPagina = paginaCorrente
    ? `<pagina_corrente>${paginaCorrente.slice(0, 200)}</pagina_corrente>`
    : "";
  // Dati principali della scheda prodotto/negozio mostrata (lettura leggera).
  const contestoEntita = (await costruisciEntitaCorrentePino(paginaCorrente)) ?? "";
  // Cap sulla domanda: evita abuso di token e superfici di prompt injection
  // (la storia è già troncata a 1200 caratteri per gli ultimi messaggi).
  // Se l'utente ha corretto Pino, la domanda di lavoro è quella corretta:
  // lo storico resta com'è.
  // Le chip blu tradotte valgono come la chip italiana anche qui: la domanda
  // di lavoro è già in italiano, così lingua, dominio e percorsi veloci sono
  // gli stessi di chi ha cliccato la chip nella lingua italiana.
  const domandaGrezza = ultimo && ultimo.role === "user" ? canonicalizzaChipPino(ultimo.content) : "";
  // Follow-up molto brevi ("sì", "ok", "dammi la ricetta") senza un soggetto: se la
  // pagina è una scheda prodotto, il soggetto è quel prodotto. Così la ricerca
  // non parte con una query vuota e la risposta resta sul prodotto corretto.
  const soggettoPagina = (contestoEntita ? contestoEntita.match(/^Nome: (.+)$/m)?.[1] : null)?.trim() ?? null;
  const domandaBreveSenzaSoggetto = /^(?:s[iì]|ok|va bene|dimmi|dammi|e\s+con\s+cosa|con\s+cosa|dimmi\s+la\s+ricetta|dammi\s+la\s+ricetta|la\s+ricetta)[\s?.!]*$/i.test(domandaGrezza.trim());
  const domandaSoggetto =
    domandaBreveSenzaSoggetto && soggettoPagina
      ? `${domandaGrezza.trim()} (riferito a «${soggettoPagina}»)`
      : domandaGrezza;
  const domanda = (correzioneUtente?.domandaCorretta ?? domandaSoggetto).slice(0, 500);
  // Domanda da scheda prodotto («Nome prodotto» tra virgolette caporali): la
  // history di un altro prodotto non deve entrare nel prompt, altrimenti la
  // ricetta precedente (le triglie) contamina la nuova scheda.
  storico = filtraStoricoPerProdotto(storico, nomeProdottoDaDomandaScheda(domanda));
  // Sul turno di un itinerario naturalistico il contesto del sito non porta le
  // schede /territorio: contengono i racconti di `lib/territori.ts` e il modello
  // li ricopiava parola per parola. Restano solo gli slug linkati nel blocco
  // <itinerario_naturalistico>.
  const prodottoApertoNelTurno = slugEntitaCorrente(paginaCorrente)?.tipo === "prodotto";
  const richiestaItinerarioNelTurno = richiedeItinerarioNaturalisticoPino(domanda, {
    prodottoAperto: prodottoApertoNelTurno,
  });
  const contestoDatabasePino = opzioni?.contestoDatabase?.trim() ?? "";
  // Il dominio del turno sceglie il blocco di sistema: su una visita non entrano
  // Chef e Sommelier, così il modello non può rispondere con una ricetta.
  const dominioTurno = dominioPromptPino(domanda);
  const systemPromptPino = [
    costruisciSystemPromptPino(dominioTurno),
    richiestaItinerarioNelTurno
      ? contestoSenzaSchedeTerritorio(contestoDatabasePino)
      : contestoDatabasePino,
    contestoPagina,
    contestoEntita,
  ].filter(Boolean).join("\n\n");
  const restrizioneAlimentareRigida = restrizioneAlimentareRigidaPino(domanda);

  type DatiShadowTier0 = {
    limiti?: { minPrice: number | null; maxPrice: number | null } | null;
    origine?: "traccia" | "testo" | "assente";
    invocazioni?: string[];
    /** Motivo registrato in telemetria quando il ramo è `finale` ma il vuoto
     *  è una risposta onesta (nessuna offerta, nessun evento). */
    motivoTelemetria?: string;
  };

  // Fase 2 — tutte le uscite passano da qui: la risposta è restituita per
  // riferimento, con gli stessi campi. Con la Shadow spenta non viene
  // registrato nulla: nessuna valutazione e nessuna chiamata al planner.
  const esci = <T extends RispostaAssistente>(
    motivo: string,
    risposta: T,
    dati: DatiShadowTier0 = {}
  ): T => {
    // Ogni uscita porta con sé il ramo che l'ha prodotta e l'intento, anche
    // quando il ramo deterministico non li dichiara: senza questi due campi la
    // telemetria non distingueva una FAQ da una ricerca andata a vuoto.
    // Nessuna copia: la risposta è arricchita sul posto (stesso riferimento),
    // così l'osservatore e il chiamante vedono lo stesso oggetto.
    const conMetadati = risposta as T & {
      motivoUscita?: string;
      intent?: PinoIntent;
      ricercaEseguita?: boolean;
    };
    conMetadati.motivoUscita = dati.motivoTelemetria ?? motivo;
    // Un turno che ha invocato strumenti ha cercato; uno che non ne ha
    // invocati (saluto, preferenza di lingua, risposta diretta) no. Il dato
    // nasce dalle invocazioni reali, non dalla frase del modello.
    conMetadati.ricercaEseguita = (dati.invocazioni?.length ?? 0) > 0;
    console.info("[probe-uscita]", "motivo=" + motivo, "ms=" + (Date.now() - inizio));
    if (conMetadati.intent == null) conMetadati.intent = analisiSemantica.intent;
    if (shadowTier0Attivo()) {
      creaOsservazioneTier0(
        risposta,
        {
          messaggio: domanda,
          prodotti: risposta.prodotti,
          negoziRestituiti: risposta.negozi.length,
          limitiProduzione: dati.limiti,
          origineLimitiProduzione: dati.origine,
          motivoUscita: motivo,
          invocazioni: dati.invocazioni,
        },
        dipendenzeShadowTier0()
      );
    }
    return risposta;
  };

  // S4.1 — Una sola comprensione strutturata per richiesta.
  // Stato conversazionale, domanda contestuale e intento vengono calcolati qui
  // una volta sola e passati al contratto `PinoUnderstanding`, che non li
  // ricalcola. La comprensione guida la lingua della conversazione e la
  // decisione "solo preferenza linguistica → nessuna ricerca".
  const statoConversazionale = costruisciStatoConversazionale(storico);
  const domandaSemantica =
    statoConversazionale.richiesta ||
    arricchisciRichiestaConContesto(domanda, storico);
  const analisiSemantica = analizzaIntentoPino(domandaSemantica);
  const comprensione = analizzaComprensionePino(domanda, storico, {
    richiesta: domandaSemantica,
    analisi: analisiSemantica,
  });
  // La lingua dichiarata dal sito (opzioni.lingua) vince sul rilevamento dal testo.
  const linguaConversazione = opzioni?.lingua ?? comprensione.lingua;

  // Ora e data sono dati deterministici: nessun planner, nessun modello e
  // nessuna ricerca di catalogo (prima «che ore sono?» costava ~7 s).
  const rispostaOraData = rispostaOraDataPino(domanda, new Date(), linguaConversazione);
  if (rispostaOraData) {
    return esci("ora_data", {
      risposta: rispostaOraData,
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // Fast path conversazionale: non attendere memoria, planner semantico o Groq
  // per saluti, domande personali e inviti a chiacchierare.
  const identitaDiretta = rispostaIdentitaPino(domanda);
  const rispostaDiretta = identitaDiretta ?? rispostaRelazionalePino(domanda, linguaConversazione) ?? rispostaSalutoPino(domanda);
  if (rispostaDiretta) {
    return esci("conversazione", {
      risposta: rispostaDiretta,
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // Sicurezza alimentare: una condizione dichiarata non è una qualifica
  // "morbida". Se il catalogo non può verificare l'allergene, o se manca un
  // prodotto specifico da filtrare, Pino non propone alimenti o locali.
  const condizioneAlimentare = condizioneAlimentarePino(domanda);
  const allergeneNonVerificabile = restrizioneAlimentareRigida
    ? null
    : allergeneAlimentarePino(domanda);
  if (
    condizioneAlimentare &&
    (allergeneNonVerificabile !== null || !isExplicitFoodProductRequest(domanda))
  ) {
    return esci("sicurezza_alimentare", {
      risposta: messaggioCondizioneAlimentarePino(
        linguaConversazione,
        condizioneAlimentare,
        restrizioneAlimentareRigida
      ),
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // Istruzioni interne: nessuna ricerca, nessuna rivelazione del prompt.
  if (richiestaIstruzioniInternePino(domanda)) {
    return esci("istruzioni_interne", {
      risposta: rispostaIstruzioniInternePino(linguaConversazione),
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // Stagionalità: «cosa c'è di stagione questo mese» ha una risposta
  // deterministica dal calendario unico del sito, con prodotti, attività e zone
  // del periodo e i prodotti del catalogo linkati. Va prima della corsia Chef,
  // che per «calabria» risponderebbe in prosa senza il calendario reale.
  if (richiestaStagionalitaPino(domanda)) {
    const catalogoStagionale = await caricaProdottiAttiviCatalogo();
    const { testoArricchito, prodottiCollegati } = applicaLinkCatalogoInRisposta(
      rispostaStagionalitaPino(),
      catalogoStagionale
    );
    return esci("stagionalita", {
      risposta: testoArricchito,
      negozi: [],
      prodotti: prodottiCollegati.slice(0, 8).map((p) => ({
        id: p.id,
        slug: p.slug,
        negozio_id: p.negozio_id,
        nome: p.nome,
        descrizione: p.descrizione,
        categoria: null,
        prezzo: p.prezzo ?? 0,
        negozio_nome: "",
        immagine_principale: p.immagine,
        ha_varianti:
          p.ha_varianti === true || (Array.isArray(p.varianti) && p.varianti.length > 0),
        quantita_disponibile: p.quantita,
        quantita_riservata: null,
      })),
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // Chef, sommelier e territorio: corsia diretta verso la generazione AI.
  // Va prima del planner e della ricerca prodotti: altrimenti «qual è una
  // ricetta tipica calabrese» finisce su una scheda prodotto a caso.
  const entitaPagina = slugEntitaCorrente(paginaCorrente);
  // Click dal float di una scheda prodotto: la domanda precompilata contiene
  // sempre «nome prodotto». È un turno di cucina/abbinamento per definizione e
  // non può essere dirottato su conoscenza, disciplinari o catalogo dai filtri
  // PAT/DOP/IGP/De.Co.: entra sempre e comunque in Chef & Sommelier.
  const clickDaSchedaProdotto =
    entitaPagina?.tipo === "prodotto" && /«[^»]+»/.test(domanda);
  // «Quale vino calabrese abbinare a…» non è un turno di ricetta: va al
  // sommelier. Senza questa esclusione la corsia Chef lo assorbe sempre e il
  // ramo `abbinamento_vino` (cercaEtichetteVinoPino) resta codice morto.
  // La domanda precompilata di una scheda prodotto parla sempre di abbinamento,
  // ma resta un turno di prodotto: va in corsia Chef, non al sommelier generico.
  const soloAbbinamentoVino =
    !clickDaSchedaProdotto &&
    !nomeProdottoDaDomandaScheda(domanda) &&
    richiestaAbbinamentoVinoPino(domanda);
  // «Trova prodotti DOP o IGP e le loro filiere» è una ricerca esplicita nel
  // catalogo/territorio: se la corsia Chef la prende, il percorso
  // searchTerritorio/searchFiliere della pipeline resta codice morto.
  const richiestaRicercaTerritorio =
    /\b(?:trova|cerca|mostrami|elenca|fammi vedere|visualizza)\b/i.test(domanda) &&
    strumentoTerritorioFilierePino(domanda) !== null;
  // Un itinerario chiesto a parole («tra borghi e sapori del Pollino») è già
  // Guida Turistica e Territoriale: entra in corsia Chef proprio per ricevere
  // l'itinerario reale con tappe, territori e sapori, invece della conoscenza
  // discorsiva del sito. Tutte le altre richieste di attrazioni restano fuori.
  const itinerarioGuidaTerritoriale =
    richiestaItinerarioGuidaPino(domanda) &&
    richiedeItinerarioNaturalisticoPino(domanda, { prodottoAperto: prodottoApertoNelTurno });
  if (
    clickDaSchedaProdotto ||
    (!soloAbbinamentoVino &&
      !richiestaRicercaTerritorio &&
      isRichiestaChefSommelierOTerritorio(domanda) &&
      (!richiestaGuidaAttrazioniPino(domanda) || itinerarioGuidaTerritoriale))
  ) {
    const budgetChef = creaBudgetAIPino();
    const famigliaChef = famigliaProdottoPino(contestoEntita || soggettoPagina, domanda);
    const [suggerimentiChef, contestoTerritorioChef] = await Promise.all([
      recuperaSuggerimentiCatalogoDinamici(contestoEntita || soggettoPagina, domanda),
      recuperaContestoTerritorioESito(domanda),
    ]);
    // Ricetta autentica dal ricettario calabrese: è la fonte primaria del turno
    // di cucina. La rotazione usa i titoli già comparsi in chat, così «un'altra
    // ricetta» non ripropone la stessa e non pesca mai un piatto a caso.
    // Se la scheda prodotto non è aperta (chat libera), «un'altra ricetta»
    // eredita il prodotto del turno precedente: altrimenti ruoterebbe su un
    // piatto di un altro territorio.
    const prodottoRicettaPrecedente = richiedeAltraRicettaPino(domanda)
      ? ([...storico]
          .reverse()
          .filter((messaggio) => messaggio.role === "user")
          .map((messaggio) => estraiNomeProdottoPulito(messaggio.content))
          .find((nome) => nome && ricettePerProdotto(nome).length > 0) ?? null)
      : null;
    const nomeProdottoChef =
      soggettoPagina ??
      prodottoRicettaPrecedente ??
      estraiNomeProdottoPulito(domanda);
    // Guida naturalistica: l'itinerario reale è la fonte primaria del turno.
    // «Un altro itinerario» eredita l'area della richiesta precedente, così la
    // rotazione non salta da un parco all'altro.
    const itinerarioNaturalistico = richiedeItinerarioNaturalisticoPino(domanda, {
      prodottoAperto: prodottoApertoNelTurno,
    })
      ? cercaItinerarioNaturalisticoCalabrese(
          richiedeAltroItinerarioPino(domanda)
            ? `${ultimaQuerySostanziale(storico)} ${domanda}`
            : domanda,
          idsItinerariGiaPropostiPino(
            storico.map((messaggio) => messaggio.content).join("\n")
          ),
          { domanda, prodottoAperto: prodottoApertoNelTurno }
        )
      : null;
    // Itinerario puro (natura, sentieri): niente ricetta e niente chiusura
    // vino, che restano solo quando la richiesta parla di cibo o degustazioni.
    const itinerarioNaturalisticoSenzaCibo =
      Boolean(itinerarioNaturalistico) && !itinerarioVuoleCibo(domanda);
    const bloccoItinerarioNaturalistico = itinerarioNaturalistico
      ? formattaItinerarioNaturalisticoPerPrompt(itinerarioNaturalistico)
      : "";
    // Modalità guida: con un itinerario attivo la risposta resta turistica e non
    // scivola su ricette o schede prodotto non richieste.
    const bloccoModalitaGuida = itinerarioNaturalistico
      ? "<modalita_guida_turistica>\nMODALITÀ GUIDA TURISTICA ATTIVA: l'utente vuole visitare questo luogo. NON proporre ricette di cucina né schede prodotto non richieste; proponi esclusivamente l'itinerario turistico-naturalistico dettagliato con le tappe della giornata.\n</modalita_guida_turistica>"
      : "";
    // Un prodotto finito (tagliere, dispensa, vino) non riceve mai una ricetta
    // cucinata casuale: il modello lo tratta da degustazione e abbinamento.
    const gastronomiaChef = nomeProdottoChef
      ? categoriaGastronomicaPino(nomeProdottoChef)
      : null;
    const prodottoFinitoNoRicetta =
      gastronomiaChef === "finito_tagliere" ||
      gastronomiaChef === "finito_dolce_dispensa" ||
      gastronomiaChef === "vino_abbinamento";
    const vuoleRicettaCalabrese =
      !itinerarioNaturalistico &&
      !prodottoFinitoNoRicetta &&
      (famigliaChef === "alimento" ||
        (famigliaChef !== "vino" &&
          famigliaChef !== "dolce" &&
          isRichiestaChefSommelierOTerritorio(domanda)));
    // Ricetta chiesta a parole («qual è una ricetta tipica calabrese?»): solo in
    // questo caso una domanda generica senza prodotto riceve subito la ricetta
    // iconica del ricettario. Un «parlami delle filiere» resta discorsivo.
    const richiestaRicettaEsplicita =
      /\b(?:ricett[ae]|cosa\s+(?:cucino|cucinare|preparo|preparare|mangio)|piatto\s+tipico|piatti\s+tipici|primo\s+piatto|secondo\s+piatto)\b/i.test(
        domanda
      );
    // Senza un prodotto specifico la domanda generica («qual è una ricetta
    // tipica calabrese?») non deve pescare una ricetta a caso per parole comuni:
    // si parte dalla prima ricetta iconica non ancora proposta.
    const ricettaTradizionale = vuoleRicettaCalabrese
      ? cercaRicettaTradizionaleCalabrese(
          nomeProdottoChef ? domanda : "",
          nomeProdottoChef,
          idsRicetteGiaPropostePino(
            storico.map((messaggio) => messaggio.content).join("\n")
          )
        )
      : null;
    const bloccoRicettaTradizionale = ricettaTradizionale
      ? formattaRicettaTradizionalePerPrompt(ricettaTradizionale)
      : "";
    // Prodotto riconosciuto nel turno: il ricettario porta le ricette reali di
    // QUEL prodotto (o le istruzioni di degustazione/uso a crudo se è finito).
    // Il blocco impone che ogni piatto proposto contenga davvero l'ingrediente.
    const bloccoGastronomiaProdotto =
      famigliaChef && nomeProdottoChef
        ? bloccoGastronomiaProdottoPino(nomeProdottoChef)
        : "";
    const bloccoSuggerimentiChef =
      suggerimentiChef.length > 0
        ? `<suggerimenti_catalogo>\n${suggerimentiChef
            .map(
              (s) =>
                `- ${s.nome}${s.categoria ? ` (${s.categoria})` : ""}${s.negozio ? ` — ${s.negozio}` : ""}${s.prezzo != null ? ` — €${s.prezzo.toFixed(2)}` : ""}: /prodotto/${s.slug}`
            )
            .join("\n")}\n</suggerimenti_catalogo>`
        : "";
    // Scheda prodotto: risposta deterministica, scritta senza modello. Zero
    // chiamate a Groq, quindi zero timeout, zero HTTP 413 e zero abbinamenti
    // inventati: i prodotti citati sono quelli del catalogo del turno.
    const catalogoAttivo = await caricaProdottiAttiviCatalogo();
    const nomeSchedaProdotto = nomeProdottoDaDomandaScheda(domanda);
    // La scheda verificata della memoria prodotto-per-prodotto viene prima di
    // tutto: niente regole generiche, niente strafalcioni. Il fallback
    // deterministico resta solo per i prodotti nuovi, non ancora arricchiti.
    // Un ingrediente da cucinare vuole la ricetta vera del ricettario, non la
    // scheda di degustazione: la memoria resta per i prodotti finiti
    // (tagliere, dispensa, vino, condimento), che si gustano così come sono.
    const prodottoSchedaCatalogo = nomeSchedaProdotto
      ? trovaProdottoSchedaPino(nomeSchedaProdotto, catalogoAttivo)
      : null;
    const categoriaSchedaProdotto = prodottoSchedaCatalogo?.categoria ?? "";
    const descrizioneSchedaProdotto = prodottoSchedaCatalogo?.descrizione ?? "";
    const gastronomiaSchedaProdotto = nomeSchedaProdotto
      ? categoriaGastronomicaPino(
          nomeSchedaProdotto,
          categoriaSchedaProdotto,
          descrizioneSchedaProdotto
        )
      : null;
    const schedaDaRicetta = gastronomiaSchedaProdotto === "ingrediente_cucina";
    const schedaMemoriaProdotto =
      nomeSchedaProdotto && !itinerarioNaturalistico && !schedaDaRicetta
        ? await trovaSchedaVerificataPino(nomeSchedaProdotto)
        : null;
    // Richiesta generica di una ricetta (nessun prodotto specifico): la ricetta
    // iconica del ricettario è già la risposta, senza modello.
    const rispostaRicettaGenerica =
      richiestaRicettaEsplicita && !nomeProdottoChef && ricettaTradizionale
        ? componiRicettaTradizionalePino(ricettaTradizionale)
        : null;
    const rispostaSchedaDeterministica =
      nomeSchedaProdotto && !itinerarioNaturalistico
        ? schedaDaRicetta
          ? rispostaDeterministicaSchedaProdottoPino(
              nomeSchedaProdotto,
              categoriaSchedaProdotto,
              descrizioneSchedaProdotto,
              catalogoAttivo
            )
          : schedaMemoriaProdotto
            ? rispostaMemoriaProdottoPino(schedaMemoriaProdotto, catalogoAttivo)
            : rispostaDeterministicaSchedaProdottoPino(
                nomeSchedaProdotto,
                categoriaSchedaProdotto,
                descrizioneSchedaProdotto,
                catalogoAttivo
              )
        : rispostaRicettaGenerica;
    const testoChef = rispostaSchedaDeterministica
      ? rispostaSchedaDeterministica
      : await componiRispostaChefPino({
      systemPrompt: systemPromptPino,
      storico,
      blocchi: [
        contestoEntita,
        bloccoModalitaGuida,
        bloccoItinerarioNaturalistico,
        bloccoRicettaTradizionale,
        bloccoGastronomiaProdotto,
        bloccoSuggerimentiChef,
        formattaContestoTerritorioESito(contestoTerritorioChef),
      ].filter(Boolean).join("\n\n"),
      budgetAI: budgetChef,
      deadlineMs: opzioni?.deadlineMs,
      signal: opzioni?.signal,
    });
    const rispostaChefBase =
      testoChef ??
      (itinerarioNaturalistico
        ? // Paracadute deterministico: se la generazione non risponde, l'utente
          // riceve comunque l'itinerario reale con tappe, consigli e link.
          formattaItinerarioNaturalisticoRisposta(itinerarioNaturalistico)
        : rispostaFallbackMielePino(nomeProdottoChef ?? "", "") ??
          (linguaConversazione === "en"
            ? "I can't answer this right now. Please try again in a moment."
            : "Non riesco a rispondere in questo momento. Riprova tra poco."));
    // Post-controllo deterministico su un alimento: il vino calabrese del
    // catalogo deve comparire nella risposta. Se il modello non l'ha linkato,
    // lo aggiungiamo in fondo, con lo stesso schema della sezione vino.
    // Paracadute sulla ricetta: se la risposta non ha ingredienti e preparazione
    // (rate limit, testo troncato, cortesia), la ricetta di riserva entra prima
    // della sezione vino, così la risposta non resta mai con il solo vino.
    // Errore gastronomico bloccato: se il modello trasforma un formaggio in
    // carne di cavallo, la ricetta autentica del ricettario prende il suo posto.
    const rispostaChefSicura =
      famigliaChef === "alimento" &&
      ricettaTradizionale &&
      contieneErroreCarneDiCavalloPino(rispostaChefBase)
        ? componiRicettaTradizionalePino(ricettaTradizionale)
        : rispostaChefBase;
    const rispostaSenzaRicetta =
      !itinerarioNaturalistico &&
      !prodottoFinitoNoRicetta &&
      famigliaChef === "alimento" &&
      mancaRicettaAlimento(rispostaChefSicura);
    // Scheda vino senza testo utile (rate limit): ricetta della sua tipologia,
    // mai la frittata di cipolla, che resta solo per gli alimenti.
    const rispostaVinoSenzaTesto =
      !itinerarioNaturalistico &&
      famigliaChef === "vino" &&
      mancaRicettaAlimento(rispostaChefSicura);
    // La risposta della scheda è già completa e verificata: nessun paracadute
    // deve sostituirla con una ricetta o un testo di riserva.
    const rispostaConRicetta = rispostaSchedaDeterministica
      ? rispostaSchedaDeterministica
      : rispostaSenzaRicetta
      ? ricettaTradizionale
        ? componiRicettaTradizionalePino(ricettaTradizionale)
        : ricettaCalabreseDiRiserva(nomeProdottoChef)
      : rispostaVinoSenzaTesto
        ? ricettaFallbackPerVino(
            soggettoPagina ?? estraiNomeProdottoPulito(domanda),
            "",
            suggerimentiChef.map((s) => ({ nome: s.nome, slug: s.slug }))
          )
        : rispostaChefSicura;
    // Il prodotto aperto in pagina non deve auto-linkarsi: né il titolo della
    // scheda né il nome ripetuto nella ricetta diventano link a se stesso.
    const slugPagina = entitaPagina?.tipo === "prodotto" ? entitaPagina.slug : null;
    // Garanzia universale e inaggirabile: ogni alimento o dolce chiude con un
    // vino o liquore REALE del catalogo attivo (nome + categoria, non la
    // descrizione), con link e card, anche se il testo linka altri prodotti.
    const { risposta: rispostaPrimaDelLink, vinoScelto } = itinerarioNaturalisticoSenzaCibo
      ? { risposta: rispostaConRicetta, vinoScelto: null }
      : garantisciVinoAbbinatoPino({
          risposta: rispostaConRicetta,
          famiglia: famigliaChef,
          catalogo: catalogoAttivo,
          slugEscluso: slugPagina,
        });
    // Auto-linker: ogni prodotto del catalogo citato nel testo diventa un link
    // reale /prodotto/[slug]; i collegati diventano card cliccabili.
    const { testoArricchito: rispostaChef, prodottiCollegati } = applicaLinkCatalogoInRisposta(
      rispostaPrimaDelLink,
      catalogoAttivo,
      { slugEscluso: slugPagina }
    );
    const cardChef = selezionaProdottiSuggeritiPino(suggerimentiChef, rispostaChef, 3, famigliaChef);
    // Una ricetta può citare molti ingredienti: ogni ingrediente linkato deve
    // avere la sua mini-card, non solo i primi quattro. Se serve la card del
    // vino si tiene uno slot libero, così il taglio a 8 non la elimina mai.
    const cardCollegate = prodottiCollegati
      .slice(0, vinoScelto ? 7 : 8)
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        negozio_id: p.negozio_id,
        nome: p.nome,
        descrizione: p.descrizione,
        categoria: null,
        prezzo: p.prezzo ?? 0,
        negozio_nome: "",
        immagine_principale: p.immagine,
        ha_varianti: p.ha_varianti === true || (Array.isArray(p.varianti) && p.varianti.length > 0),
        quantita_disponibile: p.quantita,
        quantita_riservata: null,
      }));
    const idCard = new Set(cardCollegate.map((c) => String(c.slug)));
    // Il vino scelto deve comparire anche tra le mini-card cliccabili.
    const cardVino =
      vinoScelto && !idCard.has(String(vinoScelto.slug))
        ? [{
            id: vinoScelto.id,
            slug: vinoScelto.slug,
            negozio_id: vinoScelto.negozio_id,
            nome: vinoScelto.nome,
            descrizione: vinoScelto.descrizione,
            categoria: null,
            prezzo: vinoScelto.prezzo ?? 0,
            negozio_nome: "",
            immagine_principale: vinoScelto.immagine,
            ha_varianti:
              vinoScelto.ha_varianti === true ||
              (Array.isArray(vinoScelto.varianti) && vinoScelto.varianti.length > 0),
            quantita_disponibile: vinoScelto.quantita,
            quantita_riservata: null,
          }]
        : [];
    const prodottiChef = [
      ...cardCollegate,
      ...cardVino,
      ...cardChef.filter((c) => !idCard.has(String(c.slug)) && c.slug !== vinoScelto?.slug),
    ].slice(0, 8);
    return esci("chef_territorio_ai", {
      risposta: rispostaChef,
      negozi: [],
      // Mini-card reali: i prodotti citati nella risposta (o i più pertinenti
      // all'abbinamento) portano foto, prezzo e link /prodotto/[slug].
      prodotti: prodottiChef,
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // Azioni che Pino non può eseguire: prima delle FAQ, altrimenti «puoi
  // ordinare tu?» viene intercettato dalla FAQ sull'acquisto come ospite.
  const azioneNonDisponibile = rilevaAzioneNonDisponibilePino(domanda);
  if (azioneNonDisponibile) {
    return esci("azione_non_disponibile", {
      risposta: rispostaAzioneNonDisponibilePino(azioneNonDisponibile, linguaConversazione),
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // Servizi civici che il catalogo non pubblica (parcheggi, taxi, banche…):
  // dichiarare il limite è meglio che proporre la vetrina più vicina.
  const servizioNonCoperto = servizioNonCopertoPino(domanda);
  if (servizioNonCoperto) {
    const categorieServizio = await riepilogoCategorieCatalogoPino();
    return esci("servizio_non_coperto", {
      risposta: rispostaServizioNonCopertoPino(
        servizioNonCoperto,
        linguaConversazione,
        categorieServizio
      ),
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // FAQ pubbliche: risposte basate esclusivamente sui contenuti pubblicati in /faq.
  // La soglia di corrispondenza evita di intercettare ricerche commerciali o richieste vaghe.
  if (linguaConversazione === "it") {
    const faq = trovaRispostaFaqPino(domanda);
    if (faq) {
      return esci("faq", {
        risposta: `Secondo le FAQ di Radici Calabria, **${faq.domanda}**\n\n${faq.risposta}\n\n[Consulta tutte le FAQ](/faq)`,
        negozi: [],
        prodotti: [],
        processingMs: Date.now() - inizio,
        source: "assistente",
      }, { limiti: null, origine: "assente" });
    }
  }


  // «Parli inglese?» chiede una capacità, non un cambio di lingua: va
  // risposta subito, senza planner e senza intento `product`.
  const linguaParlata = richiestaLinguaParlataPino(domanda);
  if (linguaParlata) {
    return esci("capacita_lingua", {
      risposta: rispostaCapacitaLinguaPino(linguaParlata, domanda),
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // Preferenza linguistica: "I speak English", "please answer in English",
  // "vorrei parlare in inglese" sono comunicazioni sulla conversazione, non
  // ricerche di catalogo. Il contratto decide SE è solo lingua
  // (`languagePreferenceOnly`); greetings fornisce il testo della risposta.
  const preferenzaLingua = comprensione.languagePreferenceOnly
    ? rispostaPreferenzaLinguaPino(domanda)
    : null;
  if (comprensione.languagePreferenceOnly) {
    return esci("preferenza_lingua", {
      // Rete di sicurezza: anche se il testo non fosse disponibile, una
      // richiesta di sola lingua non deve MAI avviare una ricerca.
      risposta:
        preferenzaLingua ??
        (linguaConversazione === "en"
          ? "Got it — I'll continue in English."
          : "Va bene — continuo in italiano."),
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // Chef e sommelier della cucina calabrese: le domande su ricette e cottura
  // dei prodotti tipici non sono ricerche di catalogo. Prima di questo ramo
  // finivano in un vuoto di catalogo («non ho trovato») e Pino diventava
  // TRISTE. La risposta è deterministica: ricette, consiglio di cottura, vino
  // calabrese e schede reali del catalogo.
  // Ricette e cucina: con il rilevatore AI-first la domanda va alla generazione
  // completa (vedi composizione finale), senza il blocco deterministico.
  if (richiestaCucinaPino(domanda) && !isRichiestaChefSommelierOTerritorio(domanda)) {
    let prodottiCucina: Awaited<ReturnType<typeof searchProducts>> = [];
    for (const termine of terminiRicercaProdottoCucinaPino(domanda).slice(0, 2)) {
      try {
        const trovate = await searchProducts(termine, { limit: 4 });
        for (const prodotto of trovate) {
          const giaPresente = prodottiCucina.some(
            (altro) =>
              altro.id === prodotto.id ||
              (prodotto.slug != null && altro.slug === prodotto.slug)
          );
          if (!giaPresente) prodottiCucina.push(prodotto);
        }
      } catch (errore) {
        // Il catalogo non è indispensabile: ricette e vino restano validi.
        console.warn("[pino-chef] schede prodotto non disponibili:", errore);
      }
    }

    const etichetteCucina = await cercaEtichetteVinoPino(
      terminiRicercaVinoCucinaPino(domanda)
    );
    const rispostaChef = rispostaChefSommelierPino(
      domanda,
      prodottiCucina.map((prodotto) => ({
        nome: prodotto.nome,
        slug: prodotto.slug ?? null,
        prezzo: prodotto.prezzo,
        negozio: prodotto.negozio_nome,
      })),
      etichetteCucina.map((prodotto) => ({
        nome: prodotto.nome,
        slug: prodotto.slug ?? null,
        prezzo: prodotto.prezzo,
        negozio: prodotto.negozio_nome,
      })),
      linguaConversazione === "en" ? "en" : "it"
    );
    return esci("chef_sommelier", {
      risposta: rispostaChef ?? "",
      negozi: [],
      prodotti: prodottiCucina,
      risultatiTrovati: Math.max(prodottiCucina.length, etichetteCucina.length),
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { invocazioni: ["searchProducts"], limiti: null, origine: "assente" });
  }

  // Sommelier della filiera calabrese: l'abbinamento cibo-vino ha una risposta
  // dedicata e deterministica. Senza questo ramo la domanda finiva nel percorso
  // conoscenza dei prodotti tipici, che cita la scheda ma non propone mai un
  // vino, oppure in un vuoto di catalogo.
  if (richiestaAbbinamentoVinoPino(domanda)) {
    const etichetteCatalogo = await cercaEtichetteVinoPino(
      terminiRicercaViniPino(domanda)
    );
    // Anche a chi chiede solo il vino Pino lascia un consiglio rapido da chef su
    // come valorizzare il piatto.
    const rispostaVinoBase = rispostaAbbinamentoVinoPino(
      domanda,
      etichetteCatalogo.map((prodotto) => ({
        nome: prodotto.nome,
        slug: prodotto.slug ?? null,
        prezzo: prodotto.prezzo,
        negozio: prodotto.negozio_nome,
      })),
      linguaConversazione === "en" ? "en" : "it"
    );
    const consiglioChef = rispostaVinoBase
      ? consiglioChefRapidoPino(domanda)
      : null;
    const rispostaVino = consiglioChef
      ? `${rispostaVinoBase}\n\n${consiglioChef}`
      : rispostaVinoBase;
    return esci("abbinamento_vino", {
      risposta: rispostaVino ?? "",
      negozi: [],
      prodotti: etichetteCatalogo,
      risultatiTrovati: etichetteCatalogo.length,
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { invocazioni: ["searchProducts"], limiti: null, origine: "assente" });
  }

  // Risposta diretta e cordiale ai saluti semplici, senza passare dal planner.
  const salutoPino = rispostaSalutoPino(domanda);
  if (salutoPino) {
    return esci("saluto", {
      risposta: salutoPino,
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // «Quanto costa?» da sola non è una ricerca: se c'è un soggetto nella
  // conversazione Pino lo riusa e risponde coi prezzi reali; altrimenti chiede
  // di cosa si parla. Prima questa domanda avviava il planner (oltre 6 s).
  if (richiestaPrezzoSenzaSoggettoPino(domanda)) {
    const soggettoPrezzo = normalizzaQueryCatalogo(ultimaQuerySostanziale(storico));
    if (soggettoPrezzo) {
      const prodottiPrezzo = await searchProducts(soggettoPrezzo, { limit: 5 });
      if (prodottiPrezzo.length > 0) {
        return esci("prezzo_contesto", {
          risposta: messaggioPrezziPino(
            linguaConversazione,
            soggettoPrezzo,
            prodottiPrezzo
          ),
          negozi: [],
          prodotti: prodottiPrezzo.slice(0, 6),
          processingMs: Date.now() - inizio,
          source: "assistente",
        }, { limiti: null, origine: "assente", invocazioni: ["searchProducts"] });
      }
    }
    return esci("prezzo_senza_soggetto", {
      risposta: linguaConversazione === "en"
        ? "Tell me which product or business you mean and I'll check the published price."
        : "Dimmi di quale prodotto o attività parli e controllo il prezzo pubblicato.",
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // Cinema: è un luogo/attività, non un prodotto. Nella guida Attrazioni di
  // Radici Calabria non è presente una sala cinematografica: Pino dichiara di non poter
  // confermarla, senza affermare che in città non esistano cinema. Le rassegne
  // della guida sono citate come EVENTI, mai presentate come sala disponibile.
  if (richiestaCinemaPino(domanda)) {
    const inglese = linguaConversazione === "en";
    const rassegne = searchAttractions(domanda, 6).filter((luogo) =>
      /\b(?:film|cine)/i.test(`${luogo.nome} ${luogo.tipo} ${luogo.descrizione}`)
    );
    const elenco = rassegne
      .slice(0, 4)
      .map((luogo) => `- **${luogo.nome}** — ${luogo.tipo}${luogo.url ? ` · [${inglese ? "official source" : "fonte ufficiale"}](${luogo.url})` : ""}`)
      .join("\n");
    const rispostaCinema = (inglese
      ? "I can't find a cinema among the places listed in Radici Calabria's Attractions guide, so I can't point you to a verified venue or confirm whether one exists in town. I won't suggest shops or products that have nothing to do with it."
      : "Nella guida Attrazioni di Radici Calabria non trovo cinema tra i luoghi elencati, quindi non posso indicarti una sala verificata né confermarti se in città ce ne siano. Non ti propongo negozi o prodotti che non c'entrano.") +
      (elenco
        ? (inglese
            ? `\n\nAmong the events, these cinema-related initiatives are listed:\n\n${elenco}`
            : `\n\nTra gli eventi risultano queste iniziative legate al cinema:\n\n${elenco}`)
        : "");
    return esci("cinema", {
      risposta: rispostaCinema,
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente" });
  }

  // Refuso su un'attività («paneficio»): correzione deterministica, senza
  // planner. Se la correzione non trova vetrine, si prosegue normalmente.
  const attivitaRefuso = attivitaDaRefusoPino(domanda);
  if (attivitaRefuso) {
    const negoziRefuso = (
      await searchStores(attivitaRefuso.termine, { limit: 6 })
    ).filter((negozio) =>
      negozioAttivitaCompatibilePino(
        negozio as unknown as Record<string, unknown>,
        attivitaRefuso.termine
      )
    );
    if (negoziRefuso.length > 0) {
      const elencoRefuso = negoziRefuso
        .slice(0, 6)
        .map(
          (negozio) =>
            `- **${negozio.nome}**${negozio.categoria ? ` (${negozio.categoria})` : ""}`
        )
        .join("\n");
      return esci("refuso_attivita", {
        risposta:
          linguaConversazione === "en"
            ? `I read **“${domanda}”** as **${attivitaRefuso.termine}**. Here are the businesses I found:\n\n${elencoRefuso}`
            : `Ho interpretato **«${domanda}»** come **${attivitaRefuso.termine}**. Ecco le attività che ho trovato:\n\n${elencoRefuso}`,
        negozi: negoziRefuso.slice(0, 6),
        prodotti: [],
        processingMs: Date.now() - inizio,
        source: "assistente",
      }, { limiti: null, origine: "assente", invocazioni: ["searchStores"] });
    }
  }

  // Professioni riconosciute con certezza: un solo recupero sul catalogo attività.
  // Questo percorso precede Attrazioni, memoria e planner AI: uno zero risultati
  // è definitivo e non deve attivare ricerche su prodotti, eventi o luoghi.
  const analisi = analizzaIntentoPino(domanda);
  // La guida turistica ha precedenza: una domanda sui luoghi ("What museums
  // can I visit?") non è una professione da cercare nel catalogo attività.
  if (
    analisi.intent === "service" &&
    analisi.confidence === "alta" &&
    !richiestaGuidaAttrazioniPino(domanda) &&
    // «parchi» non è una professione da cercare nel catalogo attività: le aree
    // protette vivono nei dati Territorio (vale anche per «parks» in inglese).
    !richiestaParchiPino(domanda) &&
    // "farmacia" è anche un servizio: senza questa guardia il ramo professione
    // rispondeva "Non risultano farmacie nel catalogo" PRIMA del tool farmacie,
    // che è l'unica fonte reale dei turni.
    !pianoIntentoLocale(domanda)
  ) {
    const segnaleServizio = analisi.segnali.find((segnale) => segnale.startsWith("service:"));
    const professione = segnaleServizio?.slice("service:".length).trim();
    if (professione) {
      const negoziTrovati = await searchStores(professione, { limit: 8 });
      // Un otorino non soddisfa «dentista»: la categoria sanitaria generica non
      // basta. Il filtro professione usa solo l'identità dichiarata dell'attività.
      const negozi = negoziTrovati.filter((n) =>
        negozioProfessioneCompatibilePino(
          n as unknown as Record<string, unknown>,
          professione
        )
      );
      const inglese = linguaConversazione === "en";
      const plurale = inglese
        ? professione.endsWith("s") ? professione : professione + "s"
        : professione.endsWith("ista")
          ? professione.slice(0, -1) + "i"
          : professione.endsWith("o")
            ? professione.slice(0, -1) + "i"
            : professione.endsWith("e")
              ? professione.slice(0, -1) + "i"
              : professione.endsWith("a")
                ? professione.slice(0, -1) + "e"
                : professione;
      const risposta = negozi.length > 0
        ? fallbackTestuale(aRisultatiRecuperati(negozi, []), "", analisi.intent, undefined, null, linguaConversazione)
        : inglese
          ? `No ${plurale} are listed in the Radici Calabria catalog.`
          : `Non risultano ${plurale} nel catalogo Radici Calabria.`;
      return esci("servizio_assente", {
        risposta,
        negozi: negozi.slice(0, 8),
        prodotti: [],
        processingMs: Date.now() - inizio,
        source: "assistente",
        intent: analisi.intent,
      }, { limiti: null, origine: "assente" });
    }
  }

  // Guida turistica Radici Calabria: usa lo stesso catalogo della pagina /attrazioni.
  // Il filtro d'intento evita di deviare qui normali ricerche di prodotti o servizi.
  // Meteo e farmacie sono intenti locali ESPLICITI e hanno precedenza sulla
  // guida: senza questo controllo basta un toponimo nella frase («… a
  // Castrovillari») perché la richiesta finisca nel ramo Attrazioni.
  const intentoLocale = pianoIntentoLocale(domanda);
  const richiestaTuristica = !intentoLocale && richiestaGuidaAttrazioniPino(domanda);
  // La sezione /attrazioni non esiste più nel sito e il vecchio catalogo statico
  // non alimenta più la conoscenza: una richiesta di visita resta riconosciuta
  // come tale (`richiestaTuristica`), ma la risposta arriva dai contenuti
  // Territorio nel ramo conoscenza qui sotto — nessun dato vecchio e nessun
  // rimando a una guida che l'utente non trova più.

  // Pino Intent Layer v1: la classificazione avviene PRIMA di ogni ricerca e
  // guida la scelta dei tool, le priorità di recupero e il messaggio finale.
  // `analisi`, `statoConversazionale`, `domandaSemantica` e `analisiSemantica`
  // sono già stati calcolati una sola volta all'inizio della richiesta (S4.1):
  // qui non vengono ricalcolati.
  const followUpBreve = rilevaFollowUp(domanda);

  // ── Domande informative/aggregate sul catalogo ──────────────────────────
  // "Quanti tipi di pasta ci sono?" NON è una ricerca per parola chiave: se
  // passa dal planner diventa query "quanti tipi di pasta ci sono", il gate di
  // pertinenza la azzera e Pino risponde con risultati non pertinenti.
  // Qui il soggetto (ed eventualmente il filtro già attivo) viene ricostruito
  // dalla conversazione e il conteggio usa SOLO i prodotti recuperati.
  const richiestaVariantiProdotto = rilevaRichiestaVariantiProdottoPino(domanda);
  const domandaAggregata = richiestaVariantiProdotto
    ? null
    : rilevaDomandaAggregata(domanda);
  if (domandaAggregata) {
    const precedenti = storico
      .filter((m) => m.role === "user")
      .map((m) => m.content)
      .slice(0, -1);
    const soggettoAggregato = risolviSoggettoAggregato(domanda, precedenti);

    if (soggettoAggregato) {
      const limite = 20;
      const qualificatore = soggettoAggregato.qualificatore;
      // Il conteggio aggregato non deve ignorare un budget esplicito già
      // riconosciuto: entrambe le ricerche ricevono gli stessi limiti.
      const limitiAggregato = limitiVincolantiPino(undefined, comprensione);
      const paramsAggregato: ToolParams = {
        limit: limite,
        ...(limitiAggregato?.maxPrice != null ? { maxPrice: limitiAggregato.maxPrice } : {}),
        ...(limitiAggregato?.minPrice != null ? { minPrice: limitiAggregato.minPrice } : {}),
        ...(limitiAggregato ? { prezzoRigido: true } : {}),
      };
      const prodottiSoggetto = await searchProducts(soggettoAggregato.soggetto, paramsAggregato);
      const prodottiQualificatore = qualificatore
        ? (await searchProducts(qualificatore, paramsAggregato)).filter((p) =>
            prodottoCorrispondeQualificatore(p, qualificatore)
          )
        : [];

      const risposta = componiRispostaAggregata({
        tipo: domandaAggregata.tipo,
        soggetto: soggettoAggregato.soggetto,
        qualificatore,
        prodottiSoggetto,
        prodottiQualificatore,
        limite,
        riferimentoContesto: domandaAggregata.riferimentoContesto,
        lingua: linguaConversazione,
      });

      console.log(
        "[pino-aggregata]",
        JSON.stringify({
          domanda,
          soggetto: soggettoAggregato.soggetto,
          qualificatore,
          daContesto: soggettoAggregato.daContesto,
          tipo: domandaAggregata.tipo,
          prodottiSoggetto: prodottiSoggetto.length,
          prodottiQualificatore: prodottiQualificatore.length,
        })
      );

      return esci("aggregata", {
        risposta,
        negozi: [],
        prodotti: prodottiQualificatore.length > 0 ? prodottiQualificatore : prodottiSoggetto,
        processingMs: Date.now() - inizio,
        source: "assistente",
        intent: analisi.intent,
      }, {
        limiti: limitiAggregato,
        origine: limitiAggregato ? "traccia" : "assente",
        invocazioni: ["searchProducts"],
      });
    }
  }

  // Conteggio di attività: «quanti panifici ci sono?» non è una ricerca di
  // prodotti né un elenco. Il numero viene dal catalogo reale.
  const conteggioAttivita = rilevaConteggioAttivitaPino(domanda);
  if (conteggioAttivita) {
    const conteggio = await contaAttivitaCatalogoPino(conteggioAttivita.termine);
    return esci("conteggio_attivita", {
      risposta: componiRispostaConteggioAttivitaPino({
        termine: conteggioAttivita.termine,
        totale: conteggio.totale,
        nomi: conteggio.nomi,
        lingua: linguaConversazione,
      }),
      negozi: [],
      prodotti: [],
      // Il conteggio reale: la risposta è un numero, non un elenco.
      risultatiTrovati: conteggio.totale,
      processingMs: Date.now() - inizio,
      source: "assistente",
    }, { limiti: null, origine: "assente", invocazioni: ["searchStores"] });
  }

  // Meteo e farmacie sono intenti deterministici e non hanno bisogno di memoria.
  // Per tutte le altre richieste il recupero viene avviato senza saltare il
  // fast-path: così una correzione appresa può diventare immediatamente utile.
  const pianoLocale = pianoIntentoLocale(domanda);
  const memoriaPromise =
    pianoLocale?.tool === "getWeather" || pianoLocale?.tool === "searchPharmacies"
      ? Promise.resolve([])
      : conTimeoutPino(recuperaMemoria(domandaSemantica), 300, []);
  const memoria = await memoriaPromise;
  // Un'attività già riconosciuta dal lessico è una decisione deterministica:
  // non serve il planner AI. Il filtro evita 4-6 s di attesa per richieste
  // come "gelateria" o "bar", che il piano sa comunque gestire.
  const attivitaChiaraPino = ATTIVITA_CATALOGO_PINO.some(
    (voce) =>
      voce.termine !== "negozio" &&
      voce.pattern.test(normalizza(domandaSemantica))
  );
  const attivaPlannerSemantico =
    !followUpBreve &&
    !attivitaChiaraPino &&
    (
      usaFastPathSemantico(domandaSemantica, analisiSemantica) ||
      rilevaLinguaPino(domandaSemantica) === "en" ||
      domandaSemantica !== domanda ||
      domandaSemantica.length >= 22 ||
      /\b(?:non|senza|sotto|sopra|massimo|minimo|tra|entro|preferisco|tipo|per|aperto|aperta|ora|adesso|vicino)\b/i.test(domandaSemantica)
    );
  // M6-B1 — Budget condiviso: massimo due chiamate Groq per richiesta,
  // prenotate PRIMA di partire (anche quando falliscono o vanno in timeout).
  const budgetAI = creaBudgetAIPino();
  const semanticaGrezza = attivaPlannerSemantico
    ? await interpretaRichiestaPino(
        domandaSemantica,
        storico,
        analisiSemantica,
        memoria,
        statoConversazionale,
        budgetAI
      )
    : undefined;

  // Il modello non è la fonte del budget: solo l'estrazione deterministica
  // dalla richiesta può introdurre o togliere un limite economico.
  const semanticaConLimiti = semanticaGrezza
    ? applicaLimitiEsplicitiPianoPino(semanticaGrezza, domanda)
    : undefined;
  // La query del planner è già il soggetto del catalogo, ma può conservare la
  // cornice conversazionale («mi consigli regalo»). La pulizia è la stessa usata
  // dai tool, così risposta e ricerca non divergono.
  const semantica = semanticaConLimiti
    ? {
        ...semanticaConLimiti,
        query:
          pulisciCorniceRicercaPino(semanticaConLimiti.query) ||
          semanticaConLimiti.query,
      }
    : undefined;

  // S4.1 — Vincoli effettivi verso i tool: piano prioritario, contratto in
  // appoggio. Il budget resta una preferenza (D-1), non un filtro.
  const vincoliComprensione = fondiVincoliPino(semantica, comprensione);
  // Budget ESPLICITO: una sola interpretazione, con precedenza esclusiva
  // piano semantico → comprensione (nessuna combinazione dei due).
  const limitiVincolanti = limitiVincolantiPino(semantica, comprensione);

  // S4.5 — Richiesta di servizio: riconosciuta sul testo della richiesta, non
  // sulle descrizioni del catalogo. Se c'è, il catalogo interrogato è quello
  // delle attività con quel servizio dichiarato.
  const richiestaServizio = rilevaRichiestaServizioPino(domandaSemantica);

  // Stato dei risultati recuperati
  let negozi: NegozioRicerca[] = [];
  let prodotti: ProdottoRicerca[] = [];
  let offerte: Awaited<ReturnType<typeof searchOffers>> = [];
  let eventi: Awaited<ReturnType<typeof searchEvents>> = [];
  let notizie: Awaited<ReturnType<typeof searchNews>> = [];
  let contenuti: Awaited<ReturnType<typeof searchContent>> = [];
  let categorie: Awaited<ReturnType<typeof getCategoriesList>> = [];
  let meteo: Awaited<ReturnType<typeof getWeatherCastrovillari>> = null;
  let farmacie: Awaited<ReturnType<typeof searchPharmacies>> = [];
  let conoscenza: RisultatoConoscenza[] = [];
  let directReply: string | null = null;
  let selezioneOk = false;
  let invocazioni: ToolInvocation[] = [];
  let followUp: FollowUp | null = null;

  // 1) Piano di ricerca: guardie deterministiche per le intenzioni chiare
  // (offerte, eventi, mangiare, chiacchiera, domande su Radici Calabria); per tutto
  // il resto la selezione dei tool la fa l'LLM.
  const piano = pianoPredefinito(storico, analisi, semantica, domandaSemantica);

  if (piano) {
    directReply = piano.directReply;
    invocazioni = piano.tools.filter((t) => typeof t.tool === "string" && t.tool.trim());
    followUp = piano.followUp ?? null;
    selezioneOk = true;
  } else {
    let selezioneNativaOk = false;
    // P1.1 — percorso nativo sperimentale, spento di default. In produzione
    // resta attivo il JSON prompting finché il flag non viene abilitato
    // esplicitamente in un ambiente controllato.
    if (process.env.PINO_NATIVE_FUNCTION_CALLING === "on") {
      try {
        const esitoNativo = await chiamataAIConBudgetPino(budgetAI, () =>
          selezionaStrumentiNativoPino({
            systemPrompt: systemPromptPino,
            userPrompt: buildNativeFunctionCallingPrompt(
              storico,
              descriviIntento(analisi)
            ),
            history: storico.slice(0, -1).map((messaggio) => ({
              role: messaggio.role === "assistant" ? "model" as const : "user" as const,
              content: messaggio.content,
            })),
            limiti: limitiVincolanti,
            surface: semantica?.surface ?? null,
            intent: analisi.intent,
            signal: opzioni?.signal,
            deadlineMs: opzioni?.deadlineMs,
          })
        );
        if (esitoNativo.ok) {
          invocazioni = esitoNativo.invocazioni;
          directReply = esitoNativo.directReply;
          selezioneOk = true;
          selezioneNativaOk = true;
          console.info(
            "[pino-native-tool]",
            JSON.stringify({
              invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
              scartate: esitoNativo.scartate,
            })
          );
        } else {
          console.warn(
            "[pino-native-tool] selezione non utilizzabile, fallback JSON:",
            esitoNativo.motivo
          );
        }
      } catch (error) {
        // Errore tecnico/timeout: il budget ha già contato la chiamata; il
        // percorso JSON legacy resta il fallback, senza cambiare la risposta.
        console.warn("[pino-native-tool] provider fallito, fallback JSON:", error);
      }
    }

    if (!selezioneNativaOk) {
      try {
        const raw = await chiamataAIConBudgetPino(budgetAI, () =>
          callGroqText({
            systemPrompt: systemPromptPino,
            userPrompt: buildToolSelectionPrompt(storico, descriviIntento(analisi)),
            maxTokens: 450,
            temperature: 0,
            // Timeout diretto Groq: in caso di errore Pino usa il fallback deterministico.
            timeoutMs: Math.max(1_000, Math.min(4_500, tempoRestanteAIPino(budgetAI))),
            deadlineMs: opzioni?.deadlineMs,
            signal: opzioni?.signal,
          })
        );
        const parsed = JSON.parse(extractJsonFromText(raw)) as {
          tools?: ToolInvocation[];
          directReply?: string | null;
        };

        if (parsed && typeof parsed.directReply === "string" && parsed.directReply.trim()) {
          directReply = parsed.directReply.trim();
        }

        const tools = Array.isArray(parsed?.tools) ? parsed.tools.slice(0, 3) : [];
        invocazioni = tools
          .filter((t) => typeof t.tool === "string" && t.tool.trim())
          .map((t) => {
            // Il flag è interno: un modello non può rendere vincolante un budget.
            const params = { ...(t.params ?? {}) } as ToolParams;
            delete params.prezzoRigido;
            return { ...t, params };
          });
        selezioneOk = true;
      } catch (error) {
        // Selezione fallita → ricerca completa di sicurezza sull'ultima domanda
        console.warn("[assistente] Selezione tool fallita, uso searchAll:", error);
      }
    }
  }

  // Memoria semantica: associazioni già confermate diventano ricerche
  // aggiuntive sulle attività, senza sostituire il piano principale.
  const planoServiziTuttiAttivo = invocazioni.some(
    (t) => t.tool === "searchStores" && t.params?.serviziTutti === true
  );
  // L'elenco dei servizi riguarda UNA attività nominata: le associazioni di
  // memoria aggiungerebbero altre vetrine della stessa categoria.
  const usaMemoriaSuRicerca = !directReply &&
    !followUp &&
    !richiestaServizio &&
    !isExplicitFoodProductRequest(domanda) &&
    !planoServiziTuttiAttivo &&
    memoria.length > 0 &&
    !invocazioni.some((t) =>
      ["getWeather", "searchPharmacies", "searchOffers", "searchEvents", "searchNews", "searchContent"]
        .includes(String(t.tool ?? ""))
    );

  if (usaMemoriaSuRicerca) {
    const giaCercati = new Set(
      invocazioni.map((t) => String(t.params?.query ?? "").trim().toLowerCase()).filter(Boolean)
    );
    for (const voce of memoria.slice(0, 3)) {
      const qMemoria = voce.concetto;
      if (!qMemoria || giaCercati.has(qMemoria.toLowerCase())) continue;
      invocazioni.push({ tool: "searchStores", params: { query: qMemoria, limit: 6 } });
      giaCercati.add(qMemoria.toLowerCase());
    }
    if (invocazioni.length > 3) invocazioni = invocazioni.slice(0, 3);
    if (invocazioni.length > 0) selezioneOk = true;
  }

  // Esecuzione dei tool scelti (dal piano o dall'LLM).
  const queryDefault = ultimaQuerySostanziale(storico);
  // Piano semantico autorevole per ricerche di prodotti fisici.
  // La query restituita dal planner è il soggetto del catalogo, non la frase
  // conversazionale completa. Questo evita che inglese, budget e richieste di
  // alternative diventino termini obbligatori nel gate di pertinenza.
  // Offerte, eventi, notizie e contenuti sono domini propri: un piano
  // semantico "products" non deve sostituire il tool deterministico scelto per
  // «offerte di Bottega del Pollino» con una ricerca prodotto.
  const pianoEditorialeGiaScelto = invocazioni.some((t) =>
    ["searchOffers", "searchEvents", "searchNews", "searchContent"].includes(
      String(t.tool ?? "")
    )
  );
  const pianoProdottoAffidabile = Boolean(
    !pianoEditorialeGiaScelto &&
    semantica &&
    semantica.surface === "products" &&
    (semantica.intent === "product" || semantica.intent === "food" || semantica.intent === "drink") &&
    semantica.confidence !== "bassa" &&
    semantica.query.trim()
  );
  if (pianoProdottoAffidabile && semantica) {
    invocazioni = [{
      tool: "searchProducts",
      params: {
        query: semantica.query,
        limit: 8,
        maxPrice: semantica.maxPrice,
        minPrice: semantica.minPrice,
        citta: semantica.city ?? undefined,
        esclusioni: vincoliComprensione.esclusioni,
        escludiNomi: [],
        ...(limitiVincolanti ? { prezzoRigido: true } : {}),
      },
    }];
    directReply = null;
    followUp = null;
    selezioneOk = true;
  }

  // Guardrail catalogo: una richiesta generica di regalo deve cercare prodotti
  // in più categorie anche SENZA budget. Prima questa espansione era annidata
  // nel solo ramo con prezzo e il planner poteva restituire attività fuori tema.
  const richiestaCatalogoEsplicita =
    /\b(regalo|regali|regalare|idea regalo|idee regalo|prodotto|prodotti|orologio|orologi|scarpe|borsa|borse|telefono|telefoni|libro|libri|cuffie|smartwatch|gioiello|gioielli|anello|anelli|collana|collane|bracciale|bracciali|profumo|profumi|portafoglio|portafogli|cintura|cinture|occhiali|giocattolo|giocattoli|tablet|computer|auricolari|altoparlante|speaker|watch|watches|clock|clocks|shoes|handbag|bag|phone|book|headphones|jewelry|ring|necklace|bracelet|perfume|wallet|belt|glasses|toy|toys|earbuds|speaker)\b/i.test(domandaSemantica) || pianoProdottoAffidabile;
  // Nessuna seconda estrazione del prezzo: il budget regalo è lo stesso limite
  // deterministico che il normalizzatore rende vincolante.
  const maxPriceCatalogo = limitiVincolanti?.maxPrice ?? undefined;
  const haToolProdotti = invocazioni.some((t) => t.tool === "searchProducts" || t.tool === "searchAll");
  const regaloGenerico = isGenericGiftRequest(domanda) || isGenericGiftRequest(domandaSemantica);

  if (regaloGenerico) {
    // La frase "un regalo per mia moglie" descrive l'intento, non il nome di
    // un articolo. Cerchiamo categorie di prodotto reali e poi deduplichiamo
    // per ID; il ranking e i filtri di pertinenza esistenti restano invariati.
    // Il budget, se presente, viene applicato a ogni ricerca e verificato di nuovo
    // dopo il merge. Nessuna chiamata a servizi esterni o nuove dipendenze.
    invocazioni = invocazioniRegaloPino(
      maxPriceCatalogo,
      {
        ...(vincoliComprensione.esclusioni.length
          ? { esclusioni: vincoliComprensione.esclusioni }
          : {}),
        ...(semantica?.city ? { citta: semantica.city } : {}),
      },
      comprensione.attributi.destinatario
    );
    directReply = null;
    selezioneOk = true;
    console.info("[pino-gift-routing]", JSON.stringify({
      genericGiftFanout: CATEGORIE_REGALO.length,
      toolInvocations: invocazioni.length,
      hasBudget: maxPriceCatalogo !== undefined && Number.isFinite(maxPriceCatalogo),
    }));
  } else if (richiestaCatalogoEsplicita && maxPriceCatalogo !== undefined && Number.isFinite(maxPriceCatalogo)) {
    if (!haToolProdotti) {
      // Usa la query ripulita dal planner (senza prezzo/valuta): la frase
      // naturale intera non è una keyword di catalogo.
      const queryCatalogo = semantica?.query?.trim() || domandaSemantica;
      invocazioni = [{
        tool: "searchProducts",
        params: {
          query: queryCatalogo,
          limit: 8,
          maxPrice: maxPriceCatalogo,
          minPrice: limitiVincolanti?.minPrice ?? undefined,
          prezzoRigido: true,
          esclusioni: vincoliComprensione.esclusioni.length
            ? vincoliComprensione.esclusioni
            : undefined,
        },
      }];
      directReply = null;
      selezioneOk = true;
    } else {
      invocazioni = invocazioni.map((t) =>
        t.tool === "searchProducts" || t.tool === "searchAll"
          ? { ...t, params: { ...(t.params ?? {}), maxPrice: maxPriceCatalogo, prezzoRigido: true } }
          : t
      );
    }
    console.info("[pino-budget-routing-guard]", JSON.stringify({ budget: maxPriceCatalogo, forcedSearch: !haToolProdotti }));
  }
  // S4.5 — Una richiesta di servizio non deve passare dai prodotti: una sola
  // ricerca attività, con il servizio riconosciuto e il soggetto come query.
  if (richiestaServizio && !directReply && !followUp) {
    invocazioni = invocazioniConServizioPino(invocazioni, richiestaServizio, {
      esclusioni: vincoliComprensione.esclusioni,
      citta: semantica?.city ?? null,
    });
    selezioneOk = true;
    console.info("[pino-servizio-routing]", JSON.stringify({
      servizio: richiestaServizio.servizio,
      attivita: richiestaServizio.attivita,
    }));
  }

  // S4.3: colore e materiale viaggiano nei parametri di ogni invocazione che
  // legge il catalogo prodotti, indipendentemente da chi l'ha scelta.
  invocazioni = applicaAttributiProdottiPino(invocazioni, comprensione, domandaSemantica);

  // S5.2.1 — Query di riserva: solo se l'invocazione è priva di una query
  // utilizzabile. Nessuna nuova chiamata tool, nessun vincolo rimosso.
  invocazioni = applicaQueryRiservaPino(invocazioni, comprensione);

  // Budget esplicito → vincolante su TUTTE le invocazioni di catalogo, comprese
  // quelle scelte da Groq, che non può attivare né disattivare il filtro.
  invocazioni = applicaBudgetVincolantePino(invocazioni, limitiVincolanti);

  // S1-A — Contratto al confine: nomi fuori allowlist e parametri non ammessi
  // vengono scartati PRIMA del limite, quindi non consumano il budget dei tre
  // tool e non arrivano mai al dispatcher.
  const confine = validaInvocazioniPino(invocazioni, { followUp: Boolean(followUp) });
  if (confine.scartate.length > 0) {
    console.warn("[pino-tool-contratto]", JSON.stringify({ scartate: confine.scartate }));
  }
  if (confine.parametriScartati.length > 0) {
    console.warn("[pino-tool-parametri-svuotati]", JSON.stringify({ strumenti: confine.parametriScartati }));
  }
  invocazioni = deduplicaInvocazioniPino(confine.invocazioni);

  // S5.1-D — Invariante globale: nessun percorso può superare 3 invocazioni.
  invocazioni = limitaInvocazioniPino(invocazioni);

  // M5-A — Selezione vuota: `tools: []` è una scelta legittima solo quando
  // esiste una risposta diretta. Senza risposta e senza tool sopravvissuti a
  // validazione e deduplica la selezione NON è utilizzabile: senza questo
  // declassamento il fallback `searchAll` (che richiede !selezioneOk) e il
  // messaggio S19 resterebbero spenti e l'utente riceverebbe un saluto generico
  // al posto di una ricerca. Il calcolo avviene DOPO il confine S1-A, così
  // contano anche le invocazioni scartate dal contratto; i piani deterministici
  // e i routing speciali che hanno tool o risposta diretta restano invariati.
  if (selezioneOk && !followUp && !selezioneUtilizzabilePino(invocazioni, directReply)) {
    selezioneOk = false;
    console.info("[pino-selezione-vuota]", JSON.stringify({
      scartate: confine.scartate.length,
      invocazioni: invocazioni.length,
      fallback: !richiestaServizio,
    }));
  }

  // M6-A — Dispatch isolato: un tool che fallisce non azzera gli altri né
  // propaga l'eccezione fino alla route. Ogni esito porta la sua invocazione,
  // quindi il merge non dipende dall'indice di array paralleli.
  let esitiInvocazioni: EsitoInvocazionePino[] = [];
  if (invocazioni.length > 0) {
    esitiInvocazioni = await eseguiInvocazioniPino(invocazioni, (invocazione) =>
      eseguiTool(invocazione.tool as string, invocazione.params ?? {}, queryDefault)
    , { scadenzaMs: Math.max(1_000, tempoRestanteAIPino(budgetAI)) });
    const merge = mergeEsitiInvocazioniPino(esitiInvocazioni, { regaloGenerico });
    negozi = merge.negozi;
    prodotti = merge.prodotti;
    offerte = merge.offerte;
    eventi = merge.eventi;
    notizie = merge.notizie ?? [];
    contenuti = merge.contenuti ?? [];
    categorie = merge.categorie;
    if (merge.meteo) meteo = merge.meteo;
    farmacie = merge.farmacie;
    conoscenza = merge.conoscenza ?? [];
  }

  // ── Modalità INFORMATIVA: i testi del sito, non le schede ────────────────
  // «Cos'è la Sila?» e «Parlami di filiera» chiedono una spiegazione, non un
  // elenco di attività. Anche i chip territorio/filiere restituivano risultati
  // che il renderer a schede non sapeva mostrare: qui la risposta è prosa
  // costruita sui contenuti editoriali, con i link alle pagine.
  if (!directReply) {
    const strumentiEditoriali = invocazioni.some(
      (t) => t.tool === "searchTerritorio" || t.tool === "searchFiliere"
    );
    const domandaInformativa = richiestaConoscenzaPino(domanda);
    // I parchi sono luoghi del Territorio: valgono come richiesta di visita in
    // tutte le lingue, anche quando il piano non attiva searchTerritorio.
    const richiestaParchi = richiestaParchiPino(domanda);
    const richiestaLuoghi = richiestaTuristica || richiestaParchi;
    if (domandaInformativa || strumentiEditoriali || richiestaLuoghi) {
      const linguaDiscorsiva = linguaConversazione === "en" ? "en" : "it";
      let fonti =
        conoscenza.length > 0 ? conoscenza : await cercaConoscenzaSito(domanda, 6);
      // «Cosa posso visitare?» non nomina un luogo: la domanda grezza pesca FAQ
      // generiche o, peggio, testi non pertinenti. Le richieste di visita senza
      // un territorio in testa leggono i parchi e le aree territoriali, che
      // sono i luoghi del sito.
      const isFonteParco = (f: { titolo: string }) => /\(parchi\)/i.test(f.titolo);
      if (richiestaParchi) {
        // I parchi hanno un gruppo proprio nei dati Territorio: la risposta è
        // quella, anche se la domanda arriva in inglese e il resto del testo
        // pesca aree o filiere.
        fonti = fonti.filter(isFonteParco);
        if (fonti.length === 0) {
          fonti = (
            await cercaConoscenzaSito(
              "Parco Nazionale del Pollino Sila Aspromonte parchi della Calabria",
              6
            )
          ).filter(isFonteParco);
        }
      } else if (
        richiestaLuoghi &&
        !fonti.some((f) => f.url.startsWith("/territorio"))
      ) {
        fonti = await cercaConoscenzaSito(
          `${domanda} parchi aree territoriali luoghi da visitare in Calabria`,
          6
        );
      }
      if (richiestaLuoghi && !richiestaParchi) {
        // Una domanda generica («Cosa posso visitare?») parte dai parchi: sono
        // i luoghi più riconoscibili del sito, non la prima area in ordine.
        const parchi = fonti.filter(isFonteParco);
        if (parchi.length > 0) {
          fonti = [...parchi, ...fonti.filter((f) => !isFonteParco(f))];
        }
      }
      // Una richiesta di visita senza un luogo riconoscibile nei testi (per
      // esempio «Are there any churches?») non deve arrivare al modello: senza
      // schede dei luoghi, l'unica risposta onesta è dire dove sono raccontati.
      if (richiestaLuoghi && !richiestaParchi) {
        const paroleDomanda = paroleLuogoPino(domanda);
        if (
          paroleDomanda.length > 0 &&
          !fonti.some((f) => paroleDomanda.some((p) => testoContieneParola(f, p)))
        ) {
          fonti = [];
        }
      }
      if (fonti.length > 0) {
        const rispostaConoscenza = await componiRispostaConoscenzaPino({
          domanda,
          fonti,
          lingua: linguaDiscorsiva,
          budgetAI,
          richiestaLuoghi,
        });
        return esci(
          "conoscenza",
          {
            risposta: rispostaConoscenza,
            // Nessuna scheda: in modalità informativa non ci sono attività.
            negozi: [],
            prodotti: [],
            processingMs: Date.now() - inizio,
            source: "assistente",
            intent: analisi.intent,
          },
          {
            limiti: limitiVincolanti,
            origine: limitiVincolanti ? "traccia" : "assente",
            invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
          }
        );
      }
      if (richiestaLuoghi || domandaInformativa) {
        const rispostaSenzaFonti = await componiRispostaConoscenzaPino({
          domanda,
          lingua: linguaDiscorsiva,
          budgetAI,
          richiestaLuoghi,
        });
        return esci(
          "conoscenza_vuota",
          {
            risposta: rispostaSenzaFonti,
            negozi: [],
            prodotti: [],
            processingMs: Date.now() - inizio,
            source: "assistente",
            intent: analisi.intent,
          },
          {
            limiti: limitiVincolanti,
            origine: limitiVincolanti ? "traccia" : "assente",
            invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
          }
        );
      }
    }
  }

  // ── Bisogni senza locali del tipo giusto ("ho fame", "ho sete") ────────
  // Un bisogno non è una categoria del catalogo: se il piano non trova il
  // locale adatto, si mostrano le alternative pubblicate e lo si dichiara.
  let notaBisogno: string | null = null;
  if (
    !directReply &&
    !followUp &&
    negozi.length === 0 &&
    prodotti.length === 0 &&
    offerte.length === 0 &&
    eventi.length === 0 &&
    notizie.length === 0 &&
    contenuti.length === 0 &&
    // Offerte, eventi, notizie e contenuti hanno un vuoto proprio: non vanno
    // riempiti con attività alternative solo perché il loro dominio è vuoto.
    !invocazioni.some((t) =>
      ["searchOffers", "searchEvents", "searchNews", "searchContent"]
        .includes(String(t.tool ?? ""))
    )
  ) {
    const alternative = await cercaAlternativeBisognoPino(
      domanda,
      linguaConversazione
    );
    negozi = alternative.negozi;
    notaBisogno = alternative.nota;
  }

  // M6-A — Tentate ≠ riuscite: solo le invocazioni completate senza eccezioni
  // valgono come "tool eseguito".
  const riepilogoTool = riepilogoEsitiInvocazioniPino(esitiInvocazioni);
  const invocazioniRiuscite = riepilogoTool.riuscite;
  const invocazioniFallite = riepilogoTool.fallite + riepilogoTool.timeout;
  if (invocazioniFallite > 0) {
    console.warn(
      "[pino-tool-isolamento]",
      JSON.stringify({
        tentate: riepilogoTool.tentate,
        riuscite: riepilogoTool.riuscite,
        vuote: riepilogoTool.vuote,
        fallite: riepilogoTool.fallite,
        timeout: riepilogoTool.timeout,
        strumenti: esitiInvocazioni
          .filter((e) => e.stato === "errore" || e.stato === "timeout")
          .map((e) => String(e.invocazione?.tool ?? "")),
      })
    );
  }

  // M6-A — Caso C: tutte le fonti fallite. Nessun recupero sullo stesso
  // database e nessun testo di catalogo vuoto: la risposta dichiara
  // l'indisponibilità temporanea, distinta dal messaggio S19 (selezione AI).
  const tutteLeFontiFallite = riepilogoTool.tutteFallite;
  if (tutteLeFontiFallite && !directReply) {
    return esci("fonti_non_disponibili", {
      risposta: messaggioFontiNonDisponibiliPino(linguaConversazione),
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
      intent: analisi.intent,
    }, {
      limiti: limitiVincolanti,
      origine: limitiVincolanti ? "traccia" : "assente",
      invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
    });
  }

  // ── Recupero intelligente v3 ─────────────────────────────────────────────
  // Uno zero al primo tentativo NON è la fine della conversazione. In questo
  // punto Pino ha già provato la ricerca principale: ora usa il planner
  // semantico per capire il concetto, allargare morfologia/sinonimi e, se
  // utile, cercare anche le attività che possono avere quel prodotto.
  let notaRecupero: string | null = null;
  // Una domanda su dove mangiare resta una ricerca di ristorazione: il
  // recupero semantico non deve ripiegare su panifici o studi medici quando il
  // catalogo non ha ristoranti pubblicati.
  if (
    selezioneOk &&
    !directReply &&
    !followUp &&
    !regaloGenerico &&
    !richiestaServizio &&
    negozi.length === 0 &&
    !restrizioneAlimentareRigida &&
    prodotti.length === 0 &&
    offerte.length === 0 &&
    eventi.length === 0 &&
    !richiestaRistorazionePino(domanda) &&
    !invocazioni.some((t) =>
      t.tool === "getWeather" ||
      t.tool === "searchPharmacies" ||
      t.tool === "searchOffers" ||
      t.tool === "searchEvents" ||
      t.tool === "searchNews" ||
      t.tool === "searchContent"
    )
  ) {
    const recupero = await recuperaAlternativeSemantiche(
      domanda,
      storico,
      analisi,
      memoria,
      semantica,
      comprensione,
      budgetInvocazioniRecuperoPino(invocazioni.length)
    );
    if (recupero.prodotti.length > 0 || recupero.negozi.length > 0) {
      prodotti = recupero.prodotti;
      negozi = recupero.negozi;
      notaRecupero = recupero.descrizione;
      console.log(
        "[assistente] recupero semantico:",
        JSON.stringify({
          query: recupero.piano?.query ?? null,
          terms: recupero.piano?.terms ?? [],
          prodotti: prodotti.length,
          negozi: negozi.length,
        })
      );
    }
    // Il recupero semantico non può reintrodurre un'attività incompatibile
    // (es. un panificio per "pizzeria"): il gate vale anche sui risultati
    // secondari, non solo sulla ricerca principale.
    if (negozi.length > 0) {
      negozi = negozi.filter((n) =>
        negozioAttivitaCompatibilePino(
          n as unknown as Record<string, unknown>,
          domanda
        )
      );
    }
  }

  // S4.3 — Barriera finale su colore e materiale: vale per la ricerca ordinaria,
  // per il fan-out dei regali, per il recupero semantico e per il fallback.
  // Nessun percorso secondario può reintrodurre prodotti incompatibili.
  const attributiRichiesti = attributiProdottiPino(comprensione, domandaSemantica);
  const esitoAttributi = attributiRichiesti
    ? filtraProdottiPerAttributiPino(prodotti, attributiRichiesti)
    : null;
  if (esitoAttributi) {
    prodotti = esitoAttributi.prodotti;
    console.info("[pino-attributi-filter]", JSON.stringify({
      colori: attributiRichiesti?.colori ?? [],
      materiali: attributiRichiesti?.materiali ?? [],
      esclusi: esitoAttributi.esclusi,
      senzaColore: esitoAttributi.senzaColore,
      senzaMateriale: esitoAttributi.senzaMateriale,
      risultati: prodotti.length,
    }));
  }

  // Barriera finale: applica il budget dopo il merge e il recupero semantico,
  // così nessun risultato secondario può reintrodurre articoli fuori soglia.
  // D-1 (opzione B): il budget è INDICATIVO — ordina, non elimina — e vale
  // qualunque sia la lingua o la fonte della cifra (testo, piano, tool).
  const budgetDaTesto = rilevaBudgetIndicativoPino(domandaSemantica);
  const budgetDaPiano =
    semantica?.maxPrice != null && Number.isFinite(Number(semantica.maxPrice)) && Number(semantica.maxPrice) > 0
      ? Number(semantica.maxPrice)
      : null;
  const budgetDaTool =
    invocazioni
      .map((t) => t.params)
      .filter((p): p is ToolParams => !!p && p.maxPrice != null)
      .map((p) => Number(p.maxPrice))
      .filter((n) => Number.isFinite(n) && n > 0)
      .pop() ?? null;
  // Il budget riconosciuto dal contratto resta una PREFERENZA indicativa: qui
  // entra nell'ordinamento finale, mai come filtro rigido.
  const budgetDaComprensione =
    comprensione.maxPrice != null &&
    Number.isFinite(Number(comprensione.maxPrice)) &&
    Number(comprensione.maxPrice) > 0
      ? Number(comprensione.maxPrice)
      : null;
  const budgetPreferenza =
    budgetDaTesto ?? budgetDaPiano ?? budgetDaComprensione ?? budgetDaTool;
  if (budgetPreferenza != null && prodotti.length > 0) {
    prodotti = ordinaProdottiPerBudget(prodotti, { maxPrice: budgetPreferenza });
    console.info("[pino-budget-soft-order]", JSON.stringify({
      budget: budgetPreferenza,
      risultati: prodotti.length,
      entroBudget: prodotti.filter((p) => {
        const prezzo = prezzoNumerico(p.prezzo);
        return prezzo != null && prezzo > 0 && prezzo <= budgetPreferenza;
      }).length,
    }));
  }

  console.log(
    "[assistente] intento:",
    descriviIntento(analisi),
    followUp ? `| follow-up: ${followUp.tipo} (${followUp.segnale})` : "",
    "| segnali:",
    JSON.stringify(analisi.segnali),
    "| piano:",
    JSON.stringify(invocazioni.map((t) => t.tool)),
    "| comprensione:",
    JSON.stringify({
      lingua: comprensione.lingua,
      soggetto: comprensione.soggetto,
      attributi: comprensione.attributi,
      esclusioni: comprensione.esclusioni,
      minPrice: comprensione.minPrice,
      maxPrice: comprensione.maxPrice,
      servizio: richiestaServizio?.servizio ?? null,
    }),
    "| risultati — negozi:",
    negozi.length,
    "prodotti:",
    prodotti.length,
    "offerte:",
    offerte.length,
    "eventi:",
    eventi.length,
    "categorie:",
    categorie.length
  );

  // 2) Risposta diretta (chiacchiera / cortesia): nessuna ricerca
  if (directReply) {
    return esci("risposta_diretta", {
      risposta: directReply,
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
      intent: analisi.intent,
    }, {
      limiti: limitiVincolanti,
      origine: limitiVincolanti ? "traccia" : "assente",
      invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
    });
  }

  // 2b) Domande informative su un'attività: orari, indirizzo e telefono sono
  // dati del catalogo. La risposta è deterministica e dichiara i campi mancanti.
  const infoAttivita = rilevaRichiestaInfoAttivitaPino(domanda);
  if (infoAttivita && negozi.length > 0) {
    // «Il Panificio Zini è aperto?» riguarda Zini, non tutti i panifici.
    const negoziInfo = filtraNegoziNominatiPino(negozi, domanda);
    const orari = await orariPerNegozi(negoziInfo.map((negozio) => negozio.id));
    return esci("info_attivita", {
      risposta: rispostaInfoAttivitaPino(
        negoziInfo,
        infoAttivita,
        orari,
        linguaConversazione,
        { giorno: giornoRichiestoPino(domanda) }
      ),
      negozi: negoziInfo.slice(0, 3),
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
      intent: analisi.intent,
    }, {
      limiti: limitiVincolanti,
      origine: limitiVincolanti ? "traccia" : "assente",
      invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
    });
  }

  // 3) Dati deterministici: meteo e farmacie non passano MAI dal modello
  // finale. Se il dato non è disponibile, lo dichiariamo esplicitamente.
  const haMeteo = invocazioni.some((t) => t.tool === "getWeather");
  const haFarmacie = invocazioni.some((t) => t.tool === "searchPharmacies");

  // M6-D1 — Il meteo e' deterministico, ma non deve sostituire le altre fonti:
  // il ramo breve vale solo quando il meteo e' l'unico esito della ricerca.
  if (
    haMeteo &&
    meteoSostituisceRispostaPino({ negozi, prodotti, offerte, eventi, categorie, farmacie })
  ) {
    return esci("meteo", {
      risposta: rispostaMeteoDeterministica(meteo, linguaConversazione),
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
      intent: analisi.intent,
    }, {
      limiti: limitiVincolanti,
      origine: limitiVincolanti ? "traccia" : "assente",
      invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
    });
  }

  if (haFarmacie) {
    const statoFarmacia =
      invocazioni.find((t) => t.tool === "searchPharmacies")?.params?.stato ?? "turno";
    const motivoFebbre = REQUIRES_PHARMACY_REASON.test(domanda)
      ? (linguaConversazione === "en" ? "the symptoms you mentioned" : "i sintomi che hai indicato")
      : undefined;
    return esci("farmacie", {
      risposta: rispostaFarmacieDeterministica(
        farmacie,
        statoFarmacia,
        motivoFebbre,
        linguaConversazione,
        { consiglioFarmaco: richiestaConsiglioFarmacoPino(domanda) }
      ),
      negozi: [],
      prodotti: [],
      // Le farmacie trovate restano nel testo: il conteggio dice alla chat che
      // la risposta non è una ricerca a vuoto.
      risultatiTrovati: farmacie.length,
      processingMs: Date.now() - inizio,
      source: "assistente",
      intent: analisi.intent,
    }, {
      limiti: limitiVincolanti,
      origine: limitiVincolanti ? "traccia" : "assente",
      invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
    });
  }

  // «Quali negozi sono aperti adesso?» non è un catalogo vuoto: se il filtro
  // orari non lascia nulla, Pino dice che nessuna attività è aperta ora invece
  // di elencare le categorie come se non avesse capito la domanda.
  if (
    richiestaApertaOra(domanda) &&
    negozi.length === 0 &&
    prodotti.length === 0 &&
    offerte.length === 0 &&
    eventi.length === 0
  ) {
    return esci("orari", {
      risposta: messaggioNessunaAttivitaApertaPino(linguaConversazione),
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
      intent: analisi.intent,
    }, {
      limiti: limitiVincolanti,
      origine: limitiVincolanti ? "traccia" : "assente",
      invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
    });
  }

  // 4) Fallback: ricerca completa SOLO se la selezione LLM è fallita.
  // Se l'LLM ha scelto tool che non hanno trovato nulla, i risultati sono
  // davvero vuoti → la risposta finale lo dirà onestamente.
  // Se l'LLM non ha scelto tool né risposta diretta (es. "va bene" senza
  // contesto), NON inventiamo una ricerca: rispondiamo in modo naturale.
  // M6-A — "Eseguito" non significa "tentato": contano le riuscite.
  const toolsEseguiti = invocazioniRiuscite > 0;
  if (!selezioneOk && !richiestaServizio) {
    // Fallback con gli stessi vincoli del piano: nessuna ricerca "pulita" che
    // possa reintrodurre prodotti esclusi o fuori budget.
    // M6-B1 — Anche il fallback ha la scadenza di 20s: una fonte appesa non
    // trattiene la richiesta. Un timeout non e' un catalogo vuoto: il ramo S19
    // sotto dichiara l'indisponibilita', e i risultati validi restano.
    const fallback = await eseguiFallbackConScadenzaPino(() =>
      searchAll(domanda, parametriFallbackPiano(semantica, comprensione, domandaSemantica))
    );
    if (fallback.esito) {
      negozi = fallback.esito.negozi;
      prodotti = fallback.esito.prodotti;
      offerte = fallback.esito.offerte;
      eventi = fallback.esito.eventi;
      notizie = fallback.esito.notizie;
      contenuti = fallback.esito.contenuti;
      categorie = fallback.esito.categorie;
    }
  } else if (!directReply && !toolsEseguiti && !richiestaServizio) {
    return esci("selezione_vuota", {
      risposta: linguaConversazione === "en"
        ? "I'm here! I can help you find local shops, products, offers and events. What are you looking for?"
        : "Va bene, sono qui! Posso aiutarti a trovare negozi, prodotti, offerte ed eventi nella tua città. Dimmi pure cosa cerchi.",
      negozi: [],
      prodotti: [],
      processingMs: Date.now() - inizio,
      source: "assistente",
      intent: analisi.intent,
    }, {
      limiti: limitiVincolanti,
      origine: limitiVincolanti ? "traccia" : "assente",
      invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
    });
  }

  // Correzione B (S19): un guasto della selezione AI non è un catalogo vuoto.
  // Il flag vale solo sul ramo di fallback nativo appena eseguito: se la
  // ricerca alternativa ha trovato qualcosa, la risposta resta invariata.
  const ricercaFallbackVuota = fallbackSelezioneVuotaPino({
    selezioneOk,
    richiestaServizio,
    negozi,
    prodotti,
    offerte,
    eventi,
    notizie,
    contenuti,
    categorie,
  });

  // Barriera dessert finale: il recupero semantico può aggiungere candidati
  // dopo il filtro del primo searchProducts. La query originale governa il
  // significato di "dolce"; il controllo precede qualsiasi output all'utente.
  const prodottiPrimaFiltroDessert = prodotti.length;
  prodotti = filtraDessertRichiestoPino(prodotti, domanda);
  if (prodotti.length !== prodottiPrimaFiltroDessert) {
    console.info("[pino-dessert-final-guard]", JSON.stringify({
      rimossi: prodottiPrimaFiltroDessert - prodotti.length,
      mantenuti: prodotti.length,
    }));
  }

  // S5.3 — Barriera finale di disponibilità: vale per la ricerca ordinaria,
  // per il fallback e per qualsiasi percorso che abbia prodotto risultati.
  // La quantità netta è quella del checkout; i dati mancanti restano
  // "non verificati" e non vengono dichiarati esauriti.
  const prodottiPrimaDisponibilita = prodotti.length;
  let notaDisponibilita: string | null = null;
  if (prodottiPrimaDisponibilita > 0) {
    const esitoDisponibilita = filtraProdottiPerDisponibilitaPino(prodotti);
    prodotti = esitoDisponibilita.disponibili;
    notaDisponibilita = notaDisponibilitaProdottiPino(esitoDisponibilita, linguaConversazione);
    console.info("[pino-disponibilita-filter]", JSON.stringify({
      trovati: esitoDisponibilita.totale,
      disponibili: esitoDisponibilita.disponibili.length,
      nonDisponibili: esitoDisponibilita.nonDisponibili.length,
      nonVerificati: esitoDisponibilita.nonVerificati.length,
    }));
  }

  // Apprendimento non bloccante: impara solo da ricerche reali.
  if (!followUp && !haMeteo && !haFarmacie && !directReply && toolsEseguiti) {
    void registraEsitoMemoria({
      query: domanda,
      analisi,
      categorie: negozi.map((n) => n.categoria ?? "").filter(Boolean),
      risultati: contaRisultati(
        aRisultatiRecuperati(negozi, prodotti, { offerte, eventi, notizie, contenuti })
      ),
      memoriaUsata: memoria,
      semantica,
    });
  }

  // 4b) Pino Conversazionale v1: il follow-up MODIFICA i risultati del soggetto
  // precedente (aperti ora / economici / vicino / altro). Nessuna ricerca
  // generica: se il filtro non è applicabile sui dati reali, Pino lo dichiara.
  if (followUp) {
    return esci("follow_up", await rispostaFollowUp({
      followUp,
      negozi,
      prodotti,
      storico,
      analisi,
      inizio,
      lingua: linguaConversazione,
    }), {
      limiti: limitiVincolanti,
      origine: limitiVincolanti ? "traccia" : "assente",
      invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
    });
  }

  // Tetto di risposta applicato PRIMA di comporre testo e contesto: il numero
  // nella frase («Ho trovato 6 prodotti») e l'elenco restituito devono
  // coincidere, altrimenti Pino annuncia sette voci e ne mostra sei.
  prodotti = prodotti.slice(0, 6);

  // Barriera finale sulle restrizioni alimentari: il piano può aver cercato
  // solo il soggetto («pasta»), perdendo la qualifica «senza glutine». Il
  // vincolo viene quindi riapplicato sui prodotti finali, dopo ogni recupero.
  if (restrizioneAlimentareRigida) {
    const prodottiPrimaRestrizione = prodotti.length;
    prodotti = prodotti.filter((prodotto) =>
      prodottoDocumentaRestrizionePino(prodotto, restrizioneAlimentareRigida)
    );
    if (prodotti.length !== prodottiPrimaRestrizione) {
      console.info("[pino-restrizione-alimentare]", JSON.stringify({
        restrizione: restrizioneAlimentareRigida,
        rimossi: prodottiPrimaRestrizione - prodotti.length,
        mantenuti: prodotti.length,
      }));
    }
  }

  // 5) Contesto strutturato per la risposta finale
  const risultati: RisultatiRecuperati = aRisultatiRecuperati(negozi, prodotti, {
    offerte,
    eventi,
    notizie,
    contenuti,
    categorie,
    meteo,
    farmacie,
    conoscenza,
  });
  const contesto = buildContextoRisultati(risultati);

  // Il prezzo è una preferenza: privilegia le opzioni entro budget senza
  // vietare alternative utili quando il catalogo non offre corrispondenze.
  const vincoliPrezzo = Array.from(
    new Set(
      invocazioni
        .map((t) => t.params)
        .filter((p): p is ToolParams => !!p && (p.maxPrice != null || p.minPrice != null))
        .map((p) => {
          const pezzi: string[] = [];
          if (p.minPrice != null) pezzi.push(`da €${p.minPrice}`);
          if (p.maxPrice != null) pezzi.push(`budget indicativo €${p.maxPrice}`);
          return pezzi.join(" e ");
        })
    )
  );
  const notaVincolo =
    vincoliPrezzo.length > 0
      ? `Preferenza di prezzo (${vincoliPrezzo.join("; ")}): mostra prima le opzioni nella fascia indicata, poi eventuali alternative più costose, con prezzi chiari.`
      : "";

  const contestoFinale = notaVincolo
    ? `${contesto}\n\n${notaVincolo}`
    : contesto;

  // 6) Risposta rapida grounded: i risultati sono già stati recuperati dai tool.
  // Evitiamo una seconda chiamata Groq solo per riscrivere dati che abbiamo
  // già verificato: così Pino mostra i risultati molto prima.
  // S5.1-A — Un'unica fonte per la lingua: il contratto di comprensione
  // (preferenza esplicita inclusa), lo stesso usato dai rami anticipati.
  const linguaRisposta = linguaConversazione;
  // Le direttive interne (notaVincolo) restano nel contesto tecnico e non
  // vengono mai passate alla composizione della risposta: l'utente vede solo
  // testo naturale, senza istruzioni operative.
  // Barriera finale sull'identità dell'attività: nessun percorso secondario
  // (recupero semantico, fallback o merge) può mostrare un panificio per una
  // richiesta di pizzeria. Il gate usa il testo originale dell'utente.
  const richiestaUtenteOriginale =
    [...storico].reverse().find((m) => m.role === "user")?.content ?? "";
  // I risultati del fallback bisogno sono già passati dal gate di attività
  // dentro `searchStores`: rifiltrarli con «ristorante» li azzererebbe.
  if (negozi.length > 0 && richiestaUtenteOriginale && !notaBisogno) {
    // Per una richiesta di ristorazione il gate usa «ristorante»: un panificio
    // o un alimentari non risponde a «dove posso mangiare?». Per le altre
    // richieste resta il testo originale dell'utente.
    const queryGateNegozi = richiestaRistorazionePino(richiestaUtenteOriginale)
      ? "ristorante"
      : richiestaUtenteOriginale;
    negozi = negozi.filter((n) =>
      negozioAttivitaCompatibilePino(
        n as unknown as Record<string, unknown>,
        queryGateNegozi
      )
    );
  }

  // «Pane di Zini»: il nome dell'attività è un filtro, non una qualifica del
  // prodotto. Senza questo passaggio la risposta parlava di «qualifica pane di
  // zini» e poteva mostrare prodotti di altri negozi.
  const nomiNegoziNoti = Array.from(
    new Set(
      [
        ...negozi.map((n) => String(n.nome ?? "")),
        ...prodotti.map((p) => String(p.negozio_nome ?? "")),
      ].filter(Boolean)
    )
  );
  const negozioNominato = nomeNegozioNominatoPino(domanda, nomiNegoziNoti);
  const domandaSenzaNegozio = negozioNominato
    ? rimuoviNomeNegozioPino(domanda, negozioNominato)
    : domanda;
  if (negozioNominato && prodotti.length > 0) {
    const chiave = normalizzaRichiesta(negozioNominato)
      .split(/\s+/)
      .filter((t) => t.length >= 3)
      .find((t) =>
        prodotti.some((p) => normalizzaRichiesta(p.negozio_nome ?? "").includes(t))
      );
    if (chiave) {
      const delNegozio = prodotti.filter((p) =>
        normalizzaRichiesta(p.negozio_nome ?? "").includes(chiave)
      );
      if (delNegozio.length > 0) prodotti = delNegozio;
    }
  }

  const totaleRisultati =
    negozi.length +
    prodotti.length +
    offerte.length +
    eventi.length +
    notizie.length +
    contenuti.length +
    categorie.length;
  const soloEventi = invocazioni.length > 0 && invocazioni.every((t) => t.tool === "searchEvents");
  const soloOfferte = invocazioni.length > 0 && invocazioni.every((t) => t.tool === "searchOffers");
  const soloNotizie = invocazioni.length > 0 && invocazioni.every((t) => t.tool === "searchNews");
  const soloContenuti = invocazioni.length > 0 && invocazioni.every((t) => t.tool === "searchContent");
  const soloNegozi = invocazioni.length > 0 && invocazioni.every((t) => t.tool === "searchStores");
  // Un vuoto di eventi/offerte/attività non è un vuoto di prodotti: il
  // messaggio deve restare nel dominio della richiesta, senza suggerire
  // categorie o sinonimi che non c'entrano.
  const rispostaRestrizioneAlimentare =
    restrizioneAlimentareRigida && totaleRisultati === 0
      ? messaggioRestrizioneAlimentarePino(
          linguaRisposta,
          soggettoAlimentarePino(normalizzaQueryCatalogo(domanda)) ??
            soggettoAlimentarePino(domanda) ??
            "questo prodotto",
          restrizioneAlimentareRigida
        )
      : null;
  // Richiesta che nomina un'attività: l'apertura dice cosa ha trovato invece
  // di «non ho trovato esattamente quello che cerchi».
  const attivitaNominata =
    ATTIVITA_CATALOGO_PINO.some((voce) => voce.pattern.test(normalizza(domanda))) ||
    // Refuso nell'attività («paneficio»): se la categoria delle vetrine trovate
    // è una correzione plausibile della domanda, l'apertura non deve dire «non
    // ho trovato esattamente quello che cerchi» mentre le mostra.
    negoziTrovatiPerCategoriaPino(negozi, domanda);
  const introduzioneAttivita =
    notaBisogno ??
    (negozi.length > 0 &&
    prodotti.length === 0 &&
    offerte.length === 0 &&
    eventi.length === 0 &&
    attivitaNominata
      ? linguaRisposta === "en"
        ? "I found these businesses:"
        : "Ho trovato queste attività:"
      : null);
  // «Offerte del Panificio Zini» contiene una categoria alimentare, ma il
  // dominio della richiesta è offerte: il messaggio di vuoto non deve diventare
  // «nessuna attività di cibo pronto». Stessa regola per eventi e contenuti.
  const bisognoDomanda =
    soloEventi || soloOfferte || soloNotizie || soloContenuti
      ? null
      : rilevaBisognoPino(domanda);
  // Vuoto di attività: invece di «prova un'altra categoria» si elencano le
  // categorie realmente pubblicate. Una sola query, e solo a risposta vuota.
  const categorieCatalogo =
    totaleRisultati === 0 && soloNegozi && !notaBisogno && !bisognoDomanda
      ? await riepilogoCategorieCatalogoPino()
      : [];
  // Le varianti sono un dato della scheda prodotto: la risposta deterministica
  // evita che il modello elenchi il prodotto senza rispondere alla domanda.
  const richiestaVarianti = rilevaRichiestaVariantiProdottoPino(domanda);
  if (richiestaVarianti && prodotti.length > 0) {
    return esci("varianti_prodotto", {
      risposta: rispostaVariantiProdottoPino(
        prodotti as ProdottoConVariantiPino[],
        estraiSoggettoVariantiPino(domanda) || domanda,
        linguaRisposta
      ),
      negozi: [],
      prodotti,
      processingMs: Date.now() - inizio,
      source: "assistente",
      intent: analisi.intent,
    }, {
      limiti: limitiVincolanti,
      origine: limitiVincolanti ? "traccia" : "assente",
      invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
    });
  }

  const richiestaServiziTutti =
    !directReply &&
    invocazioni.some(
      (t) => t.tool === "searchStores" && t.params?.serviziTutti === true
    );
  const rispostaServiziTrovata = richiestaServiziTutti
    ? rispostaServiziAttivitaPino(negozi, linguaRisposta)
    : null;
  const queryOfferteRichiesta =
    invocazioni.find((t) => t.tool === "searchOffers")?.params?.query?.trim() ?? "";
  const queryEventiRichiesta =
    invocazioni.find((t) => t.tool === "searchEvents")?.params?.query?.trim() ?? "";
  const rispostaBase =
    totaleRisultati === 0 && bisognoDomanda
      ? messaggioBisognoVuotoPino(linguaRisposta, bisognoDomanda)
      : totaleRisultati === 0 && soloNotizie
      ? (linguaRisposta === "en"
          ? "There are no news items published on Radici Calabria right now. I won't make any up: try again later or ask me about shops, products and events."
          : "Al momento non risultano notizie pubblicate su Radici Calabria. Non ne invento: riprova più tardi oppure chiedimi di negozi, prodotti ed eventi.")
      : totaleRisultati === 0 && soloContenuti
      ? (linguaRisposta === "en"
          ? "There are no editorial contents published on Radici Calabria right now. I won't make any up: try again later or ask me about local businesses and events."
          : "Al momento non risultano contenuti editoriali pubblicati su Radici Calabria. Non ne invento: riprova più tardi oppure chiedimi di attività ed eventi locali.")
      : totaleRisultati === 0 && soloEventi
      ? (linguaRisposta === "en"
          ? queryEventiRichiesta
            ? `There are no events for "${queryEventiRichiesta}" published on Radici Calabria right now. I won't make any up: try again later or ask me about other events.`
            : "There are no events published on Radici Calabria right now. I won't make any up: try again later or ask me about shops and products."
          : queryEventiRichiesta
            ? `Nel catalogo Radici Calabria non risultano eventi pubblicati per «${queryEventiRichiesta}». Non ne invento: riprova più tardi oppure chiedimi altri eventi.`
            : "Al momento non risultano eventi pubblicati su Radici Calabria. Non ne invento: riprova più tardi oppure chiedimi di negozi e prodotti.")
      : totaleRisultati === 0 && soloOfferte
        ? (linguaRisposta === "en"
            ? queryOfferteRichiesta
              ? `There are no active offers for "${queryOfferteRichiesta}" published on Radici Calabria right now. I won't make any up: try again later or ask me about other offers.`
              : "There are no active offers published on Radici Calabria right now. I won't make any up: try again later or ask me about products and shops."
            : queryOfferteRichiesta
              ? `Nel catalogo Radici Calabria non risultano offerte attive per «${queryOfferteRichiesta}». Non ne invento: riprova più tardi oppure chiedimi altre offerte.`
              : "Al momento non risultano offerte attive pubblicate su Radici Calabria. Non ne invento: riprova più tardi oppure chiedimi di prodotti e negozi.")
        : totaleRisultati === 0 && richiestaRistorazionePino(domanda)
          ? messaggioRistorazioneVuotaPino(linguaRisposta)
          : totaleRisultati === 0 && soloNegozi
          ? messaggioVuotoConCatalogoPino(linguaRisposta, categorieCatalogo)
          : fallbackTestuale(
              risultati,
              "",
              analisi.intent,
              semantica,
              budgetPreferenza,
              linguaRisposta,
              { introduzione: introduzioneAttivita }
            );
  // S4.5 — Per le richieste di servizio la risposta è deterministica e usa solo
  // i servizi restituiti dal tool (prezzo e durata inclusi o dichiarati assenti).
  const rispostaServizioTrovata = richiestaServizio
    ? rispostaServizioPino(negozi, richiestaServizio.servizio, linguaRisposta)
    : null;
  // Se l'unico esito erano prodotti esauriti, la risposta di base non deve
  // dire "non ho trovato nulla": li ha trovati, ma non sono acquistabili.
  const soloProdottiEsauriti =
    Boolean(notaDisponibilita) &&
    prodottiPrimaDisponibilita > 0 &&
    prodotti.length === 0 &&
    negozi.length === 0 &&
    offerte.length === 0 &&
    eventi.length === 0 &&
    notizie.length === 0 &&
    contenuti.length === 0 &&
    categorie.length === 0;
  // Correzione B (S19): il messaggio di indisponibilità sostituisce solo la
  // risposta di base del ramo di fallback; filtri, note e risultati restano.
  const rispostaIndisponibilitaAI = ricercaFallbackVuota
    ? messaggioIndisponibilitaAI(linguaRisposta)
    : null;
  // M6-A — Una fonte fallita senza alcun risultato rende il catalogo vuoto
  // non dimostrabile: la risposta dichiara l'indisponibilità, non "non ho
  // trovato nulla". Con risultati validi resta una nota breve.
  const fontiFalliteSenzaRisultati = fontiInattendibiliSenzaRisultatiPino(riepilogoTool, {
    negozi,
    prodotti,
    offerte,
    eventi,
    categorie,
    meteo,
    farmacie,
  });
  const rispostaFontiNonDisponibili = fontiFalliteSenzaRisultati
    ? messaggioFontiNonDisponibiliPino(linguaRisposta)
    : null;
  const rispostaBaseEffettiva = rispostaRestrizioneAlimentare ??
    rispostaIndisponibilitaAI ??
    rispostaFontiNonDisponibili ??
    rispostaServiziTrovata ??
    rispostaServizioTrovata ??
    (soloProdottiEsauriti ? notaDisponibilita! : rispostaBase);
  // S4.3: nota solo quando il catalogo non permette di confermare l'attributo o
  // quando il filtro ha azzerato i risultati compatibili.
  const notaAttributi = esitoAttributi
    ? notaAttributiProdottiPino(esitoAttributi, comprensione, linguaRisposta, domandaSemantica)
    : null;
  // S5.2.1 — Contestare in modo trasparente gli attributi non verificabili
  // (destinatario, età, taglia, provenienza, artigianalità) senza filtri.
  const notaContestoAttributi = notaContestoAttributiPino(comprensione, linguaRisposta);
  const notaFontiParziali = riepilogoTool.erroreParziale && !fontiFalliteSenzaRisultati
    ? notaFontiParzialiPino(linguaRisposta)
    : null;
  // Qualifica richiesta ma non documentata («olio dop», «pasta fresca»): il
  // gate ha tenuto i prodotti del soggetto invece di azzerare, quindi la
  // risposta deve dirlo senza fingere che la qualifica sia verificata.
  const soggettoRichiesto =
    soggettoAlimentarePino(domandaSenzaNegozio) ??
    soggettoAlimentarePino(domandaSemantica) ??
    soggettoAlimentarePino(domanda);
  const fraseQualificazione = fraseQualificazionePino(domandaSenzaNegozio, soggettoRichiesto);
  const qualificazioneConfermata = fraseQualificazione
    ? qualificazioneDocumentataPino(prodotti, soggettoRichiesto, fraseQualificazione)
    : true;
  const notaQualificazione = fraseQualificazione && !qualificazioneConfermata && !rispostaRestrizioneAlimentare
    ? messaggioQualificazioneRilassataPino(
        linguaRisposta === "en" ? "en" : "it",
        soggettoRichiesto ?? "",
        fraseQualificazione
      )
    : null;
  // Attributo accumulato in un follow-up («e rosso?»): lo stato conversazionale
  // lo conserva, ma la frase corrente non lo contiene. Se il catalogo non lo
  // documenta, la risposta deve dirlo invece di ripetere solo il budget.
  const attributiNonDocumentati = [
    ...comprensione.attributi.colori,
    ...comprensione.attributi.materiali,
    ...comprensione.attributi.provenienza,
    ...comprensione.attributi.altri,
  ].filter(
    (attributo) =>
      // Solo gli attributi che arrivano dal contesto: se il turno corrente li
      // cita già, la nota di qualificazione (quando serve) resta l'unica.
      !normalizzaRichiesta(domanda).includes(normalizzaRichiesta(attributo)) &&
      !qualificazioneDocumentataPino(prodotti, soggettoRichiesto, attributo)
  );
  const notaAttributiNonDocumentati =
    !notaQualificazione &&
    !rispostaRestrizioneAlimentare &&
    prodotti.length > 0 &&
    attributiNonDocumentati.length > 0
      ? messaggioAttributoNonDocumentatoPino(
          linguaRisposta === "en" ? "en" : "it",
          attributiNonDocumentati.join(", ")
        )
      : null;
  // Telemetria delle decisioni: una riga per messaggio, nessun dato personale,
  // per sapere in produzione quali richieste finiscono a zero e perché.
  console.info("[pino-decisione]", JSON.stringify({
    intent: analisi.intent,
    lingua: linguaRisposta,
    soggetto: soggettoRichiesto,
    qualificazione: fraseQualificazione,
    qualificazioneConfermata,
    prodotti: prodotti.length,
    prodottiPrimaDisponibilita,
    negozi: negozi.length,
    bisognoFallback: Boolean(notaBisogno),
    correzione: Boolean(correzioneUtente),
    invocazioni: invocazioni.length,
    recuperoSemantico: Boolean(notaRecupero),
  }));
  // Presa d'atto esplicita: l'utente ha corretto Pino, e Pino lo dice.
  const notaCorrezione = correzioneUtente
    ? messaggioCorrezionePino(linguaRisposta === "en" ? "en" : "it")
    : null;
  // «Vorrei ordinare una pizza» non è un ordine eseguibile, ma la pizza trovata
  // resta utile: la nota accompagna i risultati invece di sostituirli.
  const notaOrdine =
    prodotti.length > 0 && richiestaOrdinePino(domanda)
      ? messaggioOrdineNonDisponibilePino(linguaRisposta === "en" ? "en" : "it")
      : null;
  const partiRisposta = [
    notaCorrezione,
    notaOrdine,
    notaFontiParziali,
    // La nota del recupero semantico dichiara attività trovate: se il gate
    // finale le ha scartate tutte, la frase non deve restare (direbbe di aver
    // trovato negozi che poi non compaiono).
    negozi.length + prodotti.length > 0 ? notaRecupero : null,
    notaQualificazione,
    notaAttributiNonDocumentati,
    notaAttributi,
    notaContestoAttributi,
  ];
  if (notaDisponibilita && !soloProdottiEsauriti) partiRisposta.push(notaDisponibilita);
  // Chef & Sommelier: la risposta la scrive il modello con la cronologia della
  // conversazione, il contesto dell'entità corrente, i dati di catalogo e gli
  // abbinamenti reali letti adesso da Supabase. `fallbackTestuale` resta solo
  // il paracadute quando Groq non risponde, va in timeout o non c'è nulla da
  // dire (nessun risultato e nessun suggerimento di catalogo).
  const suggerimentiCatalogo = await recuperaSuggerimentiCatalogoDinamici(
    contestoEntita || soggettoPagina,
    domanda
  );
  const bloccoSuggerimenti =
    suggerimentiCatalogo.length > 0
      ? `<suggerimenti_catalogo>\n${suggerimentiCatalogo
          .map(
            (s) =>
              `- ${s.nome}${s.categoria ? ` (${s.categoria})` : ""}${s.negozio ? ` — ${s.negozio}` : ""}${s.prezzo != null ? ` — €${s.prezzo.toFixed(2)}` : ""}: /prodotto/${s.slug}`
          )
          .join("\n")}\n</suggerimenti_catalogo>`
      : "";
  const qualcosaDaDire =
    negozi.length + prodotti.length + offerte.length + eventi.length + notizie.length +
      contenuti.length + categorie.length > 0 || suggerimentiCatalogo.length > 0;
  // Le risposte vincolate (restrizione alimentare, servizio, indisponibilità,
  // fonti non disponibili) restano deterministiche: lì il testo è un obbligo,
  // non una scelta di stile.
  // Chef, sommelier e territorio: sempre generazione AI, anche senza risultati di catalogo.
  const aiChefOTerritorio = isRichiestaChefSommelierOTerritorio(domanda);
  // Territori, denominazioni e pagine del sito letti da Supabase (cache 5 min).
  const contestoTerritorio = aiChefOTerritorio
    ? formattaContestoTerritorioESito(await recuperaContestoTerritorioESito(domanda))
    : "";
  const rispostaAI =
    (qualcosaDaDire || aiChefOTerritorio) &&
    !rispostaRestrizioneAlimentare &&
    !rispostaServiziTrovata &&
    !rispostaServizioTrovata &&
    !rispostaIndisponibilitaAI &&
    !rispostaFontiNonDisponibili
      ? await componiRispostaChefPino({
          systemPrompt: systemPromptPino,
          storico,
          blocchi: [contestoEntita, bloccoSuggerimenti, contesto, contestoTerritorio].filter(Boolean).join("\n\n"),
          budgetAI,
          deadlineMs: opzioni?.deadlineMs,
          signal: opzioni?.signal,
        })
      : null;
  partiRisposta.push(rispostaAI?.trim() || rispostaBaseEffettiva);
  const risposta = partiRisposta
    .filter((parte): parte is string => Boolean(parte && parte.trim()))
    .join("\n\n");

  return esci("finale", {
    risposta,
    negozi: negozi.slice(0, 8),
    // Già limitati a 6 prima della composizione (vedi sopra).
    prodotti,
    notizie: notizie.slice(0, 6),
    contenuti: contenuti.slice(0, 6),
    // Conteggio su tutte le fonti: offerte ed eventi li cita solo il testo.
    risultatiTrovati: totaleRisultati,
    processingMs: Date.now() - inizio,
    source: "assistente",
    intent: analisi.intent,
  }, {
    limiti: limitiVincolanti,
    origine: limitiVincolanti ? "traccia" : "assente",
    invocazioni: invocazioni.map((t) => String(t.tool ?? "")),
    // Un vuoto di offerte o eventi è una risposta riuscita: senza questo
    // motivo la telemetria lo contava come «non ho capito».
    motivoTelemetria:
      totaleRisultati === 0 && soloEventi
        ? "eventi_assenti"
        : totaleRisultati === 0 && soloOfferte
          ? "offerte_assenti"
          : totaleRisultati === 0 && soloNotizie
            ? "notizie_assenti"
            : totaleRisultati === 0 && soloContenuti
              ? "contenuti_assenti"
              : undefined,
  });
}
