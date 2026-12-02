/**
 * Suggerimenti di abbinamento letti dal catalogo in tempo reale.
 *
 * Pino non ha una lista fissa di prodotti: ogni richiesta legge da Supabase le
 * voci pubblicate oggi (prodotti attivi di negozi attivi). Così i prodotti
 * inseriti in futuro entrano automaticamente nei suggerimenti senza modificare
 * il codice. Non inventa nulla: ogni suggerimento è una riga reale con il suo
 * slug, da linkare come /prodotto/[slug].
 */

import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { callGroqText } from "@/lib/ai/groq";
import type { ProdottoRicerca } from "@/lib/ricerca-ai";
import { buildFinalPrompt } from "./prompt";
import {
  cercaRicettaTradizionaleCalabrese,
  componiRicettaTradizionalePino,
} from "./ricettario-calabrese";
import {
  categoriaProdottoPino,
  eBevandaDaAbbinarePino,
  eProdottoFinitoPino,
  type CategoriaProdottoPino,
} from "./prodotti-pino";
import {
  chiamataAIConBudgetPino,
  tempoRestanteAIPino,
  type BudgetPinoAI,
} from "./budget-ai";

export type SuggerimentoCatalogo = {
  id: string;
  nome: string;
  slug: string;
  categoria: string | null;
  descrizione: string | null;
  prezzo: number | null;
  negozio: string | null;
  negozio_id: string;
  immagine_principale: string | null;
  ha_varianti: boolean;
  quantita_disponibile: number | null;
  quantita_riservata: number | null;
};

/** Suggerimento pronto per le mini-card prodotto della chat. */
export function prodottoDaSuggerimentoCatalogo(s: SuggerimentoCatalogo): ProdottoRicerca {
  return {
    id: s.id,
    slug: s.slug,
    negozio_id: s.negozio_id,
    nome: s.nome,
    descrizione: s.descrizione,
    categoria: s.categoria,
    prezzo: s.prezzo ?? 0,
    negozio_nome: s.negozio ?? "",
    immagine_principale: s.immagine_principale,
    ha_varianti: s.ha_varianti,
    quantita_disponibile: s.quantita_disponibile,
    quantita_riservata: s.quantita_riservata,
  };
}

/**
 * Mini-card da mostrare in chat: prima i prodotti che Pino ha citato davvero,
 * poi i più pertinenti all'abbinamento, al massimo `massimo` card.
 */
/**
 * Post-controllo sull'output di un alimento: se la risposta non cita il vino
 * calabrese scelto dal catalogo, restituisce quel vino perché il chiamante lo
 * aggiunga in fondo. Restituisce null se la risposta lo cita già o se il
 * catalogo non ha vini calabresi.
 */
export function vinoDaAppendereAlimento(
  suggerimenti: SuggerimentoCatalogo[],
  testo: string
): SuggerimentoCatalogo | null {
  const vino = suggerimenti.find((s) => eVinoCalabreseSuggerimento(s));
  if (!vino) return null;
  if (testo.includes(`/prodotto/${vino.slug}`)) return null;
  return vino;
}

/**
 * Paracadute sulla ricetta di un alimento: vero quando la risposta non contiene
 * una ricetta completa (ingredienti o preparazione mancanti, o il messaggio di
 * cortesia al posto del testo), per esempio dopo un rate limit di Groq.
 */
/** Prefissi conversazionali da togliere dalla domanda per ottenere il nome del prodotto. */
const PREFISSI_CONVERSAZIONALI =
  /^\s*(?:dammi|dimmi|mi\s+(?:dai|dici|consigli|suggerisci)|consigliami|suggeriscimi|vorrei|cerco|come\s+(?:cucinare|preparare|fare)|una\s+ricetta|un[ae]?\s+ricetta|ricetta|abbinamento|abbinami|calabres[ei]|tradizional[ei]|con|di|per|da|il|lo|la|un|una)\b[\s:]*/i;

/**
 * Parole che descrivono la domanda, non un prodotto: se restano da sole la
 * frase è generica («qual è una ricetta tipica calabrese?») e non va trattata
 * come il nome di un ingrediente.
 */
const GENERICHE_RICETTA_PINO =
  /\b(?:qual[ei]?|cos[ae]?|cosa|che|ch[ei]|è|e'|mi|ci|si|posso|potrei|dammi|dimmi|dai|consigliami|consigli|suggerisci|suggeriscimi|vorrei|cerco|trovami|trova|trovo|trovare|dove|una?|uno|il|lo|la|i|gli|le|ricett[ae]|tipic[oaie]|tradizional[ei]|calabres[ei]|piatt[oi]|cucin[ao]|cucinare|prepar[ao]|preparare|fare|faccio|mangiare|mangio|abbin\w*|vino|vini|prodotto|prodotti|local[ei]|regione|stagion\w*|tipicità|negozi[oi]?|comprare|acquistare|loro|filiere?|produttori|produttore|aziende?|eccellenze?|variet[àa]|esistono)\b/gi;

const PREPOSIZIONI_AI_BORDI_PINO =
  /^(?:con|per|da|di|del|dello|della|dei|degli|delle|in|su|a|ad)\b[\s:]*|\s*\b(?:con|per|da|di|del|dello|della|dei|degli|delle|in|su|a|ad)$/gi;

/**
 * Nome pulito del prodotto dentro una domanda utente. Se c'è un nome tra «»
 * o tra virgolette lo usa; altrimenti toglie i prefissi conversazionali, le
 * parole della domanda e i pezzi dopo " e consigliami...", così il testo della
 * domanda non finisce mai tra gli ingredienti. Quando non resta un prodotto
 * vero restituisce "": il chiamante pescherà una ricetta reale dal ricettario
 * invece di inventare un piatto «alla calabrese».
 */
export function estraiNomeProdottoPulito(input: string): string {
  const testo = input.trim();
  const tra = testo.match(/«([^»]+)»/) ?? testo.match(/"([^"]+)"/);
  if (tra) return tra[1].trim();
  let t = testo.split(/\s+e\s+(?:consiglia|consigliami|suggerisci|suggeriscimi|dimmi|dammi)\b|[?!,;]/i)[0];
  let precedente = "";
  while (t !== precedente) {
    precedente = t;
    t = t.replace(PREFISSI_CONVERSAZIONALI, "");
  }
  t = t
    .replace(GENERICHE_RICETTA_PINO, " ")
    .replace(/\s+/g, " ")
    .trim();
  let pulito = t;
  let prima = "";
  while (pulito !== prima) {
    prima = pulito;
    pulito = pulito.replace(PREPOSIZIONI_AI_BORDI_PINO, "").trim();
  }
  // Restano solo categorie o congiunzioni («DOP o IGP»): nessun prodotto.
  const significativo = pulito.replace(/\b(?:dop|igp|deco|de\.co\.|pat|o|e)\b/gi, " ").trim();
  if (!/[a-zà-ù]{3}/i.test(significativo)) return "";
  return pulito;
}

export function mancaRicettaAlimento(testo: string): boolean {
  const t = testo.toLowerCase();
  const haIngredienti = /ingredienti/.test(t);
  const haPreparazione = /preparazione|procedimento/.test(t);
  const cortesia = /non riesco a rispondere|riprova tra poco|i can't answer this right now/.test(t);
  return cortesia || !haIngredienti || !haPreparazione;
}

/**
 * Ricetta calabrese di riserva, calibrata sull'alimento. Per gli ortaggi noti
 * usa una ricetta dedicata; per il resto una ricetta generica sull'ingrediente.
 */
export function ricettaCalabreseDiRiserva(input: string): string {
  const nome = estraiNomeProdottoPulito(input);
  const n = nome.toLowerCase();
  if (/cipoll/.test(n)) {
    return [
      "**1. La Ricetta: Frittata calabrese con Cipolla bianca di Castrovillari e Pecorino del Pollino**",
      "- *Ingredienti (4 pers.):* 6 uova, 2 cipolle bianche di Castrovillari, 80 g di Pecorino del Pollino grattugiato, 3 cucchiai di olio extravergine, sale e pepe.",
      "- *Preparazione:* affetta sottilmente le cipolle e falle appassire piano nell'olio per 20 minuti, finché sono dolci. Sbatti le uova con il pecorino, sale e pepe, versa sulle cipolle e cuoci a fuoco basso con coperchio per 8-10 minuti. Gira o finisci sotto il grill fino a dorare.",
    ].join("\n");
  }
  if (/peperoncin|peperon|crusco|spezi|erba|origan|finocchiet/.test(n)) {
    return [
      `**1. La Ricetta: Spaghetti aglio, olio e ${nome} calabrese**`,
      `- *Ingredienti (4 pers.):* 320 g di spaghetti, 5 cucchiai di olio extravergine d'oliva, 2 spicchi d'aglio, 1 cucchiaino di ${nome} calabrese, prezzemolo tritato, sale.`,
      `- *Preparazione:* lessa gli spaghetti in acqua salata. Scalda l'olio con l'aglio a fettine senza farlo scurire, aggiungi ${nome} e spegni subito. Scola la pasta al dente, saltala nel condimento con un mestolo di acqua di cottura e il prezzemolo.`,
    ].join("\n");
  }
  // Prodotto non coperto dai rami storici: la ricetta arriva dal ricettario
  // tradizionale, non più da un template «prodotto alla calabrese».
  const ricetta = cercaRicettaTradizionaleCalabrese(nome, nome);
  if (ricetta) return componiRicettaTradizionalePino(ricetta);
  return [
    `**1. La Ricetta: ${nome} alla calabrese**`,
    `- *Ingredienti (4 pers.):* 400 g di ${nome}, 3 cucchiai di olio extravergine d'oliva, 1 spicchio d'aglio, sale, pepe e un pizzico di peperoncino.`,
    `- *Preparazione:* pulisci e taglia ${nome} a pezzi regolari. Soffriggi l'aglio nell'olio, aggiungi il prodotto, sala e cuoci a fuoco medio con coperchio finché è tenero, circa 20 minuti. Termina con peperoncino e un filo d'olio a crudo.`,
  ].join("\n");
}

export function selezionaProdottiSuggeritiPino(
  suggerimentiGrezzi: SuggerimentoCatalogo[],
  testo: string,
  massimo = 3,
  famiglia: CategoriaProdottoPino | null = null
): ProdottoRicerca[] {
  // Su un vino non si abbinano altri vini o liquori: restano solo i cibi.
  const suggerimenti =
    famiglia === "vino"
      ? suggerimentiGrezzi.filter((s) => !eBevandaSuggerimento(s))
      : suggerimentiGrezzi;
  const normalizzato = normalizzaTesto(testo);
  const citati = suggerimenti.filter((s) => {
    const nome = normalizzaTesto(s.nome);
    return nome.length > 3 && normalizzato.includes(nome);
  });
  const ordine = [
    ...citati,
    ...suggerimenti.filter((s) => !citati.includes(s)),
  ];
  let scelti = ordine.slice(0, Math.max(0, massimo));
  // Su un alimento da cucinare la card del vino non deve mai mancare, anche se
  // il modello non l'ha linkato: se nei primi posti non c'è, entra al posto
  // dell'ultimo complemento.
  if (famiglia === "alimento" && massimo > 0) {
    const vino = ordine.find((s) => eVinoCalabreseSuggerimento(s));
    if (vino && !scelti.includes(vino)) {
      scelti = [...scelti.slice(0, Math.max(0, massimo - 1)), vino];
    }
  }
  return scelti.map(prodottoDaSuggerimentoCatalogo);
}

function eVinoCalabreseSuggerimento(s: SuggerimentoCatalogo): boolean {
  return eBevandaDaAbbinarePino(s.nome, s.categoria ?? "") && !eProdottoFinitoPino(s.nome);
}

/** Vero per vini, passiti e liquori: su un vino non vanno mai abbinati. */
function eBevandaSuggerimento(s: SuggerimentoCatalogo): boolean {
  return eBevandaDaAbbinarePino(s.nome, s.categoria ?? "");
}

type RigaProdottoCatalogo = {
  id: string;
  nome: string;
  slug: string | null;
  categoria: string | null;
  descrizione: string | null;
  prezzo: number | null;
  negozio_id: string;
  immagine_principale: string | null;
  ha_varianti: boolean | null;
  quantita_disponibile: number | null;
  quantita_riservata: number | null;
};

const CAMPI_PRODOTTO_CATALOGO =
  "id, nome, slug, categoria, descrizione, prezzo, negozio_id, immagine_principale, ha_varianti, quantita_disponibile, quantita_riservata";

const LIMITE_SUGGERIMENTI = 5;
const LIMITE_FALLBACK = 8;

// Parole che indicano cibo gastronomico da abbinare a un vino.
const CATEGORIE_CIBO = ["salumi", "formaggi", "conserve", "pasta", "dolci", "olio", "miele", "pane"];

// Abbinamento ai dolci e ai prodotti finiti: si cercano passiti e liquori.
const TERMINI_PASSITI_LIQUORI = [
  "moscato",
  "passito",
  "liquore",
  "amaro",
  "greco di bianco",
  "magliocco dolce",
  "vino",
];

// Alimenti da cucinare: prima le etichette calabresi, poi il resto dei vini.
const TERMINI_VINI_ALIMENTO = [
  "terre di cosenza",
  "montonico",
  "pollino rosato",
  "pollino rosso",
  "cirò",
  "ciro",
  "gaglioppo",
  "magliocco",
  "mantonico",
  "greco",
  "savuto",
  "bivongi",
  "vino",
  "rosato",
  "rosso",
];

// Termini delle etichette calabresi da abbinare a un alimento da cucinare.
const TERMINI_VINI_CALABRESI_DEDICATI = [
  "vino",
  "doc",
  "igp",
  "cirò",
  "ciro",
  "pollino",
  "montonico",
  "mantonico",
  "gaglioppo",
  "magliocco",
  "savuto",
  "terre di cosenza",
  "rosato",
  "rosso",
];

// Ingredienti complementari da suggerire accanto a un ortaggio o un legume.
const TERMINI_COMPLEMENTI_ALIMENTO = [
  "pecorino",
  "caciocavallo",
  "ricotta",
  "olio",
  "guanciale",
  "peperoncino",
  "pane",
  // Ingredienti-chiave delle ricette: così il modello ha gli slug per linkarli.
  "pasta",
  "fileja",
  "cipolla",
  "patata",
  "fagiol",
  "nduja",
  "salumi",
  // Presìdi Slow Food e ingredienti base delle ricette: aglio, melanzana,
  // pomodorino, arancia, caprino entrano anche nella lettura mirata.
  "aglio",
  "melanzan",
  "pomodor",
  "arancia",
  "caprin",
  "piparelle",
];

// Cibo gastronomico da abbinare quando la domanda è su un vino.
const TERMINI_CIBO_VINO = [
  "salumi",
  "formaggi",
  "conserve",
  "pasta",
  "olio",
  "miele",
  "pane",
  "pecorino",
  "caciocavallo",
  "nduja",
];

/**
 * Vero per un vino o una bevanda: usa la classificazione di prodotti-pino, che
 * non scambia «Cipolla bianca di Castrovillari» per un vino bianco.
 */
export function entitaEVino(entita: string | null | undefined): boolean {
  return categoriaProdottoPino(String(entita ?? "")) === "vino";
}

function normalizzaTesto(testo: string): string {
  return String(testo ?? "")
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Vero per un prodotto che si beve: vini, passiti e liquori. Usa la stessa
 * classificazione della garanzia del vino (nome + categoria reale), non il
 * solo nome: «Pecorino del Pollino PAT» resta un alimento.
 */
function eBevandaAbbinamentoPino(p: RigaProdottoCatalogo): boolean {
  return eBevandaDaAbbinarePino(p.nome, p.categoria ?? "");
}

/** Vero per un'etichetta di vino (i liquori restano fuori). */
function eVinoPino(p: RigaProdottoCatalogo): boolean {
  const testo = `${p.nome} ${p.categoria ?? ""}`;
  return categoriaProdottoPino(p.nome, p.categoria ?? "") === "vino" && !eProdottoFinitoPino(testo);
}

/** Vero per formaggi, salumi, olio e altri ingredienti da portare in tavola. */
function eComplementoAlimentoPino(p: RigaProdottoCatalogo): boolean {
  const categoria = String(p.categoria ?? "").toLowerCase();
  if (CATEGORIE_CIBO.some((c) => categoria.includes(c))) return true;
  const testo = normalizzaTesto(`${p.nome} ${categoria}`);
  return TERMINI_COMPLEMENTI_ALIMENTO.some((termine) => testo.includes(termine));
}

function punteggioTermini(p: RigaProdottoCatalogo, termini: string[]): number {
  const testo = normalizzaTesto(`${p.nome} ${p.categoria ?? ""}`);
  const indice = termini.findIndex((termine) => testo.includes(termine));
  return indice === -1 ? termini.length : indice;
}

function terminiMiratiPino(famiglia: CategoriaProdottoPino): string[] {
  switch (famiglia) {
    case "dolce":
      return TERMINI_PASSITI_LIQUORI;
    case "alimento":
      return [...TERMINI_VINI_ALIMENTO, ...TERMINI_COMPLEMENTI_ALIMENTO];
    default:
      return TERMINI_CIBO_VINO;
  }
}

/**
 * Famiglia del prodotto corrente: il modello chiede sempre il caso giusto.
 *
 * Il blocco `<entita_corrente>` contiene anche descrizione e istruzione (che
 * per un alimento nominano espressamente il vino): classificare l'intero testo
 * trasformava ogni formaggio o salume in una «bevanda» e faceva saltare la
 * garanzia dell'abbinamento. Si leggono soltanto le righe `Nome:` e
 * `Categoria:` della scheda; senza scheda aperta vale il prodotto tra
 * virgolette della domanda, altrimenti la domanda stessa.
 */
export function famigliaProdottoPino(
  entitaCorrente: string | null | undefined,
  query: string
): CategoriaProdottoPino {
  const entita = String(entitaCorrente ?? "");
  const nome = entita.match(/^Nome:\s*(.+)$/m)?.[1]?.trim();
  if (nome) {
    const categoria = entita.match(/^Categoria:\s*(.+)$/m)?.[1]?.trim() ?? "";
    return categoriaProdottoPino(nome, categoria);
  }
  const domanda = String(query ?? "");
  const virgolettato = domanda.match(/«([^»]+)»/)?.[1]?.trim();
  return categoriaProdottoPino(virgolettato || domanda);
}

function deduplicaPerSlug(righe: RigaProdottoCatalogo[]): RigaProdottoCatalogo[] {
  const visti = new Set<string>();
  const uniche: RigaProdottoCatalogo[] = [];
  for (const riga of righe) {
    const chiave = String(riga.slug ?? riga.id);
    if (visti.has(chiave)) continue;
    visti.add(chiave);
    uniche.push(riga);
  }
  return uniche;
}

async function cercaProdottiCatalogo(
  db: ReturnType<typeof createAdminSupabaseClient>,
  idsNegozi: string[],
  termini: string[] | null,
  limite: number
): Promise<RigaProdottoCatalogo[]> {
  let query = db
    .from("prodotti")
    .select(CAMPI_PRODOTTO_CATALOGO)
    .eq("attivo", true)
    .in("negozio_id", idsNegozi);
  if (termini && termini.length > 0) {
    query = query.or(
      termini
        .flatMap((termine) => [`nome.ilike.%${termine}%`, `categoria.ilike.%${termine}%`])
        .join(",")
    );
  }
  const { data } = await query.order("created_at", { ascending: false }).limit(limite);
  return (data ?? []) as unknown as RigaProdottoCatalogo[];
}

// Negozio dei Presìdi Slow Food della Calabria: va sempre interrogato e i suoi
// prodotti vanno preferiti negli abbinamenti.
const SLUG_NEGOZIO_PRESIDI = "slow-food-shop";

/** Vero per un Presidio Slow Food, un DOP/IGP o una De.Co. del catalogo. */
function ePresidioPino(p: RigaProdottoCatalogo, idsPresidi: string[]): boolean {
  if (idsPresidi.includes(String(p.negozio_id))) return true;
  const nome = normalizzaTesto(p.nome);
  return /\b(dop|igp|presidio)\b/.test(nome) || /\bd\.?e\.?c\.?o\.?\b/.test(nome);
}

function ordinaCandidatiPino(
  righe: RigaProdottoCatalogo[],
  famiglia: CategoriaProdottoPino,
  idsPresidi: string[] = []
): RigaProdottoCatalogo[] {
  // Dolci e prodotti finiti: solo passiti, vini dolci e liquori, i più vicini
  // all'abbinamento per primi (Moscato al Governo, Greco di Bianco, liquori).
  if (famiglia === "dolce") {
    return righe
      .filter(eBevandaAbbinamentoPino)
      .sort((a, b) => punteggioTermini(a, TERMINI_PASSITI_LIQUORI) - punteggioTermini(b, TERMINI_PASSITI_LIQUORI));
  }
  // Alimento da cucinare: prima i vini calabresi (servono all'abbinamento),
  // poi gli ingredienti complementari. Così la ricetta ha sempre la bottiglia.
  if (famiglia === "alimento") {
    const vini = righe
      .filter(eVinoPino)
      .sort((a, b) => punteggioTermini(a, TERMINI_VINI_ALIMENTO) - punteggioTermini(b, TERMINI_VINI_ALIMENTO))
      .slice(0, 3);
    const complementi = righe
      .filter((p) => !eBevandaAbbinamentoPino(p) && eComplementoAlimentoPino(p))
      .sort((a, b) => {
        // I Presìdi Slow Food, DOP, IGP e De.Co. vengono prima: sono gli
        // ingredienti che Pino deve citare quando la ricetta li richiede.
        const presidio = Number(ePresidioPino(b, idsPresidi)) - Number(ePresidioPino(a, idsPresidi));
        return presidio !== 0
          ? presidio
          : punteggioTermini(a, TERMINI_COMPLEMENTI_ALIMENTO) -
              punteggioTermini(b, TERMINI_COMPLEMENTI_ALIMENTO);
      });
    return [...vini, ...complementi];
  }
  // Domanda su un vino: il cibo gastronomico di categorie note viene prima,
  // con i Presìdi in testa.
  return righe
    .filter((p) => !eBevandaAbbinamentoPino(p) && String(p.categoria ?? "").trim() !== "")
    .sort((a, b) => {
      const presidio = Number(ePresidioPino(b, idsPresidi)) - Number(ePresidioPino(a, idsPresidi));
      return presidio !== 0
        ? presidio
        : punteggioTermini(a, TERMINI_CIBO_VINO) - punteggioTermini(b, TERMINI_CIBO_VINO);
    });
}

/**
 * Restituisce fino a 5 prodotti reali da abbinare alla domanda corrente:
 * - se l'entità è un vino/bevanda, prodotti gastronomici (salumi, formaggi, ecc.);
 * - se è un alimento, vini e bevande del catalogo.
 * In caso di errore o di catalogo vuoto restituisce [] (il chiamante resta onesto).
 */
export async function recuperaSuggerimentiCatalogoDinamici(
  entitaCorrente: string | null | undefined,
  query: string
): Promise<SuggerimentoCatalogo[]> {
  const famiglia = famigliaProdottoPino(entitaCorrente, query);
  try {
    const db = createAdminSupabaseClient();
    const { data: negoziAttivi } = await db
      .from("negozi")
      .select("id, nome, slug")
      .eq("attivo", true)
      .is("deleted_at", null)
      .limit(500);
    const negozi = (negoziAttivi ?? []) as { id: string; nome: string; slug: string | null }[];
    if (negozi.length === 0) return [];
    const nomeNegozio = new Map(negozi.map((n) => [String(n.id), n.nome]));

    const idsNegozi = negozi.map((n) => String(n.id));
    // Slow Food Shop: interrogato sempre a parte, così i 14 Presìdi entrano
    // nei suggerimenti anche quando le query per termine non li pescano.
    const idsPresidi = negozi
      .filter((n) => n.slug === SLUG_NEGOZIO_PRESIDI)
      .map((n) => String(n.id));

    // Due letture in parallelo: una mirata sui termini dell'abbinamento (così i
    // passiti e le etichette calabresi entrano anche se sono righe vecchie) e
    // una recente come rete di sicurezza quando il catalogo non ha quei termini.
    const [mirati, recenti, vini, presidi] = await Promise.all([
      cercaProdottiCatalogo(db, idsNegozi, terminiMiratiPino(famiglia), 60),
      cercaProdottiCatalogo(db, idsNegozi, null, 200),
      // Per un alimento: lettura dedicata ai vini calabresi, così la bottiglia
      // da abbinare c'è sempre anche se le altre letture l'hanno esclusa.
      famiglia === "alimento"
        ? cercaProdottiCatalogo(db, idsNegozi, TERMINI_VINI_CALABRESI_DEDICATI, 40)
        : Promise.resolve([] as RigaProdottoCatalogo[]),
      // Presìdi Slow Food: sempre presenti, prima degli altri suggerimenti.
      idsPresidi.length > 0
        ? cercaProdottiCatalogo(db, idsPresidi, null, 40)
        : Promise.resolve([] as RigaProdottoCatalogo[]),
    ]);
    const righe = deduplicaPerSlug([...vini, ...presidi, ...mirati, ...recenti]);
    // Su un vino il catalogo offre solo cibo: nessun altro vino o liquore.
    const tutti = righe.filter(
      (p) => Boolean(p.slug) && !(famiglia === "vino" && eBevandaAbbinamentoPino(p))
    );
    const ordinati = ordinaCandidatiPino(tutti, famiglia, idsPresidi);

    // Filtro per parola chiave senza risultati: il catalogo attivo resta visibile
    // con gastronomia e bevande, così il suggerimento non torna mai vuoto.
    const sorgente =
      ordinati.length > 0
        ? ordinati
        : [
            ...tutti.filter((p) => !eBevandaAbbinamentoPino(p)).slice(0, 4),
            ...tutti.filter((p) => eBevandaAbbinamentoPino(p)).slice(0, 4),
          ];
    const limite = ordinati.length > 0 ? LIMITE_SUGGERIMENTI : LIMITE_FALLBACK;
    const visti = new Set<string>();
    const risultato: SuggerimentoCatalogo[] = [];
    for (const p of sorgente) {
      const slug = String(p.slug);
      if (visti.has(slug)) continue;
      visti.add(slug);
      risultato.push({
        id: String(p.id),
        nome: p.nome,
        slug,
        categoria: p.categoria,
        descrizione: p.descrizione,
        prezzo: p.prezzo == null ? null : Number(p.prezzo),
        negozio: nomeNegozio.get(String(p.negozio_id)) ?? null,
        negozio_id: String(p.negozio_id),
        immagine_principale: p.immagine_principale,
        ha_varianti: Boolean(p.ha_varianti),
        quantita_disponibile: p.quantita_disponibile,
        quantita_riservata: p.quantita_riservata,
      });
      if (risultato.length >= limite) break;
    }
    return risultato;
  } catch (errore) {
    console.warn("[pino-suggerimenti] catalogo non disponibile:", errore);
    return [];
  }
}

/**
 * Risposta discorsiva finale di Pino (Chef & Sommelier): il modello scrive il
 * testo con la cronologia, l'entità corrente, i dati di catalogo e i
 * suggerimenti letti adesso. Se Groq non risponde (errore, timeout o budget
 * esaurito) restituisce null e il chiamante usa il paracadute deterministico.
 */
export async function componiRispostaChefPino({
  systemPrompt,
  storico,
  blocchi,
  budgetAI,
  deadlineMs,
  signal,
}: {
  systemPrompt: string;
  storico: Parameters<typeof buildFinalPrompt>[0];
  blocchi: string;
  budgetAI: BudgetPinoAI | undefined;
  deadlineMs?: number;
  signal?: AbortSignal;
}): Promise<string | null> {
  try {
    const testo = await chiamataAIConBudgetPino(budgetAI, () =>
      callGroqText({
        systemPrompt,
        userPrompt: buildFinalPrompt(storico, blocchi),
        temperature: 0.45,
        maxTokens: 2200,
        timeoutMs: Math.max(1_000, Math.min(8_000, tempoRestanteAIPino(budgetAI))),
        deadlineMs,
        signal,
      })
    );
    return testo?.trim() ? testo.trim() : null;
  } catch (errore) {
    console.warn("[pino-finale] risposta AI non disponibile:", errore);
    return null;
  }
}
