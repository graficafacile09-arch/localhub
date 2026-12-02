/**
 * Regole pure e condivise per il routing di Pino.
 * Nessun accesso a rete, database o provider AI: queste decisioni devono
 * essere deterministiche e testabili prima di eseguire i tool.
 */

// I soggetti alimentari (italiani e inglesi) vivono in `lexicon.ts`: un solo
// posto da estendere per tutte le decisioni di routing di Pino.
import { SOGGETTI_ALIMENTARI_PINO, SOGGETTI_ALIMENTARI_INGLESI_PINO } from "./lexicon.ts";
import { richiestaCucinaPino } from "./chef-sommelier";
import { isWeatherQuery, isPharmacyQuery } from "./local-intents";
const RE_ORARI_PARCHEGGI_CHEF = /\b(?:parcheggi\w*|orari)\b/i;
import { richiestaAbbinamentoVinoPino } from "./abbinamenti-vino";
import {
  richiedeItinerarioMarinoPino,
  richiedeItinerarioNaturalisticoPino,
} from "./itinerari-calabresi";
import { TERRITORI } from "../territori";

const FOOD_PRODUCTS: readonly string[] = [
  ...SOGGETTI_ALIMENTARI_PINO,
  ...SOGGETTI_ALIMENTARI_INGLESI_PINO,
];

/**
 * Sottoinsieme INGLESE di `FOOD_PRODUCTS`: sono le stesse parole già presenti
 * nella lista, non un secondo vocabolario. Serve a distinguere una parola
 * singola inglese ("bread") da una parola italiana ("pane"): la prima è già di
 * per sé una richiesta esplicita di quel prodotto, la seconda resta al livello
 * di intento (che cerca anche le attività, come prima).
 */
const ENGLISH_FOOD_PRODUCTS = new Set(SOGGETTI_ALIMENTARI_INGLESI_PINO);

function normalizza(testo: string): string {
  return String(testo ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Le quattro chip blu di Pino con la formulazione italiana canonica e le
 * traduzioni dei dizionari en/fr/de/es. Sono le frasi esatte che la chat
 * mostra all'utente e che questi clicca: la mappatura le riporta all'italiano,
 * così ogni lingua attiva lo stesso percorso deterministico (ricetta,
 * stagionalità, filiere DOP/IGP, itinerario del Pollino) senza passare dal
 * modello e senza inventare prodotti o ricette «alla calabrese».
 */
const CHIP_TRADOTTE_PINO: ReadonlyArray<{
  italiana: string;
  tradotte: readonly string[];
}> = [
  {
    italiana: "Qual è una ricetta tipica calabrese?",
    tradotte: [
      "What's a typical Calabrian recipe?",
      "Quelle est une recette typique de Calabre ?",
      "Was ist ein typisches kalabrisches Rezept?",
      "¿Cuál es una receta típica calabresa?",
    ],
  },
  {
    italiana: "Cosa c'è di stagione in Calabria questo mese?",
    tradotte: [
      "What's in season in Calabria this month?",
      "Qu'est-ce qui est de saison en Calabre ce mois-ci ?",
      "Was ist diesen Monat in Kalabrien in Saison?",
      "¿Qué está de temporada en Calabria este mes?",
    ],
  },
  {
    italiana: "Trova prodotti DOP o IGP e le loro filiere",
    tradotte: [
      "Find DOP or IGP products and their supply chains",
      "Trouve des produits DOP ou IGP et leurs filières",
      "Finde DOP- oder IGP-Produkte und ihre Lieferketten",
      "Encuentra productos DOP o IGP y sus cadenas de valor",
    ],
  },
  {
    italiana: "Consigliami un itinerario tra borghi e sapori del Pollino",
    tradotte: [
      "Recommend an itinerary through the villages and flavours of Pollino",
      "Conseille-moi un itinéraire entre villages et saveurs du Pollino",
      "Empfiehl mir eine Route durch Dörfer und Aromen des Pollino",
      "Recomiéndame un itinerario entre pueblos y sabores del Pollino",
    ],
  },
];

/**
 * Riporta alla formulazione italiana una delle quattro chip blu tradotte in
 * inglese, francese, tedesco o spagnolo. Una frase che non è una chip (o che
 * è già in italiano) torna com'era: nessun'altra domanda viene riscritta.
 */
export function canonicalizzaChipPino(query: string): string {
  const q = normalizza(String(query ?? ""));
  if (!q) return query;
  const voce = CHIP_TRADOTTE_PINO.find(({ tradotte }) =>
    tradotte.some((tradotta) => normalizza(tradotta) === q)
  );
  return voce ? voce.italiana : query;
}

/**
 * Formulazione italiana canonica di una delle quattro chip blu, o `null` se
 * la frase è un'altra domanda. Serve a non tradurre una chip già italiana
 * quando la lingua del sito è en/fr/de/es: è già la domanda di lavoro.
 */
export function chipItalianaCanonicaPino(query: string): string | null {
  const q = normalizza(String(query ?? ""));
  if (!q) return null;
  return CHIP_TRADOTTE_PINO.find(({ italiana }) => normalizza(italiana) === q)?.italiana ?? null;
}

/** Richiesta esplicita di un alimento come bene da cercare nel catalogo. */
/**
 * Richiesta di ristorazione: "dove si mangia", "vorrei mangiare qualcosa",
 * "ho fame", "where can I eat". È un bisogno di posti/attività, non una
 * ricerca di prodotti alimentari: senza questa guardia il planner può
 * ripiegare su panifici o studi medici che non rispondono alla domanda.
 */
export function richiestaRistorazionePino(query: string): boolean {
  const q = normalizza(String(query ?? ""));
  if (!q) return false;
  return (
    /\b(?:dove|posto|consigli(?:ami|atemi)?|qual(?:e|i))\b[\s\S]{0,40}\b(?:mangiare|mangia|mangiarsi)\b/.test(q) ||
    /\b(?:dove si mangia|dove mangiare|posto dove mangiare)\b/.test(q) ||
    /\b(?:vorrei|voglio|mi va di|possiamo)\s+mangiare\s+(?:qualcosa|qualche cosa)\b/.test(q) ||
    /\bcosa\s+(?:posso|si\s+puo|si\s+può|potrei)\s+mangiare\b/.test(q) ||
    /\bcosa\s+mangio\b|\bcosa\s+si\s+mangia\b/.test(q) ||
    /\b(?:ho fame|qualcosa da mangiare)\b/.test(q) ||
    /\b(?:where (?:can|should|do) i (?:eat|get something to eat)|where to eat|something to eat|a place to eat)\b/.test(q) ||
    /\b(?:i (?:want|would like) to eat|i m hungry|im hungry|i am hungry)\b/.test(q)
  );
}

export function isExplicitFoodProductRequest(query: string): boolean {
  const q = normalizza(query);
  if (!q) return false;

  const token = new Set(q.split(/\s+/));
  const hasFoodSubject = FOOD_PRODUCTS.some((term) => token.has(term));
  if (!hasFoodSubject) return false;

  // Una richiesta di ristorazione/consumo non va confusa con un acquisto.
  if (/\b(?:eat|eating|hungry|lunch|dinner|breakfast|snack|mangiare|fame|pranzo|cena|colazione)\b/.test(q)) {
    return false;
  }

  // Parola singola inglese di alimento: non contiene un verbo, ma non è
  // nemmeno una richiesta di ristorazione (la guardia sopra l'ha già esclusa).
  // Il confronto è per TOKEN ESATTO sul vocabolario già esistente: "bread" sì,
  // "breadsticks" e "breadcrumbs" no (nessuna regex permissiva).
  const parole = q.split(/\s+/).filter(Boolean);
  if (parole.length === 1 && ENGLISH_FOOD_PRODUCTS.has(parole[0])) return true;

  return /\b(?:im looking for|i am looking for|looking for|i want|i need|want|need|find me|show me|can you find|could you find|buy|purchase|shopping for|cerco|cerca|cercando|sto cercando|trovami|trova|compro|comprare|acquistare|vorrei|voglio|mi serve|ho bisogno di)\b/.test(q);
}

/**
 * Richiesta commerciale di un prodotto alimentare («Avete l'olio del Pollino?»).
 *
 * Il toponimo da solo non basta a trasformare un acquisto in una visita
 * turistica: senza questa guardia «Avete l'olio extravergine del Pollino?»
 * finiva nella guida Attrazioni e l'utente riceveva il Parco invece dei
 * prodotti. Nessun verbo di acquisto (o nessun soggetto di prodotto) = nessuna
 * esclusione: «Vorrei visitare il Parco Nazionale del Pollino» resta un luogo.
 */
export function richiestaProdottoCommercialePino(query: string): boolean {
  // L'apostrofo diventa spazio: in «l'olio» il soggetto è «olio» e senza
  // questa normalizzazione il token sarebbe «lolio» (nessun prodotto trovato).
  const q = normalizza(String(query ?? "").replace(/[’']/g, " "));
  if (!q) return false;

  const haSoggettoProdotto = FOOD_PRODUCTS.some((term) =>
    new RegExp(`\\b${term}\\b`).test(q)
  );
  if (!haSoggettoProdotto) return false;

  return /\b(?:avete|avete voi|vendete|comprate|cercate|cerco|sto cercando|trovami|mi serve|mi servirebbe|comprare|acquistare|acquisto|ordinare|ordino|prezzo|prezzi|quanto costa|quanto costano|costo|disponibile|disponibili|in vendita|sapete se avete|do you have|do you sell|how much|price|i need|i want|i'm looking for|im looking for)\b/.test(q);
}

/**
 * Richiesta di ristorazione (ristorante, trattoria, agriturismo, dove mangiare):
 * va alla risposta di orientamento, senza inventare locali.
 */
export function richiestaLocaliRistorazionePino(query: string): boolean {
  const q = normalizza(String(query ?? ""));
  return /\b(?:ristorante\w*|trattorie?|agriturism\w*|pizzeri[ae]|osteria|osterie|dove mangiare|dove si mangia|dove posso mangiare)\b/.test(q);
}

/** Richiesta di logistica: spedizioni, consegne, corrieri. */
export function richiestaSpedizionePino(query: string): boolean {
  const q = normalizza(String(query ?? ""));
  return /\b(?:spedizion\w*|spedire|spedisc\w*|consegn\w*|corrier\w*|tempi di consegna|tempi di spedizione|shipping|delivery|shipment)\b/.test(q);
}

/** Richiesta di offerte, sconti o promozioni del catalogo (`searchOffers`). */
export function richiestaOfferteCatalogoPino(query: string): boolean {
  const q = normalizza(String(query ?? ""));
  return /\b(?:offerte?|sconti?|promozion\w*|promo|saldi|offers?|discounts?|deals?|promotions?)\b/.test(q);
}

// Nomi di centri e aree calabresi che non sono un comune di `lib/territori.ts`
// ma sono comunque destinazioni di viaggio.
const CENTRI_CALABRESI_EXTRA: readonly string[] = [
  "Civita", "Frascineto", "Altomonte", "Scilla", "Bagnara", "Gerace", "Stilo",
  "Pentedattilo", "Rossano", "Corigliano", "Sibari", "Rocca Imperiale", "Ciro",
  "Cosenza", "Catanzaro", "Reggio Calabria", "Crotone", "Vibo Valentia",
  "Sila", "Pollino", "Aspromonte", "Serre", "Costa degli Dei", "Costa Viola",
  "Riviera dei Cedri", "Costa dei Gelsomini", "Alto Ionio", "Saracena", "Rotonda",
  "Mormanno", "Morano Calabro", "Castrovillari", "Tropea",
];

const NOMI_TERRITORIO_CALABRESI: readonly string[] = [
  ...TERRITORI.map((t) => normalizza(t.nome)),
  ...CENTRI_CALABRESI_EXTRA.map((n) => normalizza(n)),
].filter(Boolean);

/** Intenti di viaggio, visita, escursione, mare o itinerario. */
const RE_INTENTO_VIAGGIO_PINO =
  /\b(?:voglio andare|vorrei andare|andare a|andare in|andare sul|andiamo a|vorrei visitare|voglio visitare|cosa vedere|cosa fare|weekend|gita|escursion\w*|trekking|sentier\w*|mare|spiaggi\w*|borgo|borghi|parco|parchi|itinerar\w*|visitare|vacanz\w*|montagna|montagne)\b/;

/** Richiesta esplicita di cibo, ricette o acquisto: non è turismo. */
const RE_CIBO_O_ACQUISTO_PINO =
  /\b(?:ricett\w*|cucin\w*|cibo|mangiare|ristorant\w*|trattori\w*|agriturism\w*|comprare|acquistare|acquisto|prodott\w*|offert\w*|sconti\w*|spedizion\w*|consegn\w*|ingredient\w*|abbinar\w*|vino|formaggi\w*|salumi?|miele|confettur\w*)\b/;

/**
 * Turismo o territorio calabrese: un comune, borgo, parco o area della
 * Calabria con un intento di viaggio/visita ("voglio andare a Castrovillari",
 * "cosa vedere a Tropea", "gita in Sila"). Se la frase chiede esplicitamente
 * cibo, ricette o prodotti da acquistare, resta fuori: vince la gastronomia.
 */
export function richiestaTurismoOTerritorioPino(messaggio: string): boolean {
  const q = normalizza(canonicalizzaChipPino(String(messaggio ?? "")));
  if (!q) return false;
  if (RE_CIBO_O_ACQUISTO_PINO.test(q)) return false;
  const nominaTerritorio = NOMI_TERRITORIO_CALABRESI.some((nome) =>
    new RegExp(`\\b${nome}\\b`).test(q)
  );
  if (!nominaTerritorio) return false;
  return RE_INTENTO_VIAGGIO_PINO.test(q);
}

/** Prodotti finiti da degustazione: si mangiano così, non si trasformano in ricette. */
const RE_PRODOTTO_FINITO_PINO =
  /\b(?:pecorin\w*|caciocavallo|caprin\w*|cacioricott\w*|formaggi\w*|soppressat\w*|capocoll\w*|salsicci\w*|pancett\w*|gammun\w*|salumi?|miele|confettur\w*|marmellat\w*|sott'?oli|sottoli|liquor\w*|amar\w*)\b/;

/** Richiesta di ricetta o uso di un prodotto finito: va al tagliere/degustazione. */
export function richiestaDegustazionePino(query: string): boolean {
  const q = normalizza(canonicalizzaChipPino(String(query ?? "")));
  if (!q || !RE_PRODOTTO_FINITO_PINO.test(q)) return false;
  return /\b(?:ricett\w*|come usare|come abbinare|abbinare|abbinamento|cosa posso fare con|cosa si puo fare con|cosa fare con|cosa cucino con|usare)\b/.test(q);
}

/**
 * Richiesta di una sala cinematografica (o di andare al cinema).
 *
 * È un LUOGO/ATTIVITÀ, non un prodotto: deve essere gestita nel dominio
 * attrazioni/servizi e mai trasformata in una ricerca di catalogo. Restano
 * fuori le richieste di eventi/rassegne (già coperte dagli eventi), i prodotti
 * che si usano al cinema (proiettore, TV, DVD..., anche al plurale) e gli
 * abbonamenti.
 */
export function richiestaCinemaPino(query: string): boolean {
  const q = normalizza(query);
  if (!/\b(?:cinema|multisala|movie\s*theat(?:er|re)|movies?)\b/.test(q)) return false;
  // Eventi, rassegne e programmazione seguono il dominio eventi.
  if (/\b(?:eventi|evento|rassegn[ae]|festival|mostr[ae]|concerti?|programma|programmazione|events?)\b/.test(q)) return false;
  // Prodotti e servizi legati al cinema (anche al plurale) e abbonamenti non
  // sono una richiesta di sala: restano nel dominio del catalogo.
  return !/\b(?:proiett\w*|videoproiett\w*|televisor\w*|tv|dvd|blu\s?ray|pellicol[ae]|locandin[ae]|poster|abbonament\w*)\b/.test(q);
}

/** Richieste generiche in inglese/italiano che chiedono la guida Attrazioni. */
export function isBroadAttractionsRequest(query: string): boolean {
  const q = normalizza(query);
  return /\b(?:cosa vedere|luoghi da vedere|attrazioni?|attractions?|monumenti?|monuments?|visitare|dintorni|borghi?|villages?|turismo|tour|itinerario|things to see|places to visit|tourist attractions?|sights|what to visit|what can i visit|what should i see|surroundings|nearby places|tourism|itinerary)\b/.test(q);
}

// ─── Tabella di routing ──────────────────────────────────────────────────────

/** Domini in cui una richiesta può finire prima di toccare i tool. */
export type DominioRoutingPino =
  | "cinema"
  | "attrazioni"
  | "eventi"
  | "prodotti";

/**
 * Richiesta esplicita di eventi/rassegne: non è una richiesta di visita.
 * Altrimenti parole come «eventi», «concerto» o «cosa succede stasera»
 * finiscono nella guida Attrazioni solo perché la frase contiene la città.
 */
const RE_RICHIESTA_EVENTI_PINO =
  /\b(?:eventi|evento|manifestazion\w*|rassegn\w*|concerti?|sagre?|fiere?|spettacol\w*|festival|events?|what'?s on|what is on|what'?s happening|cosa succede|che succede)\b/i;

/**
 * Parole che indicano un acquisto o un prodotto: «cerco un negozio di articoli
 * per il teatro» non è una visita, anche se contiene «teatro».
 */
const RE_CONTESTO_ACQUISTO_PINO =
  /\b(?:comprare|compro|acquistare|acquisto|negozi[oi]|boutique|commerciale|commerciali|supermercat[oi]|prodott[oi]|shampoo|regal[oi]|prezz[oi]|offerte?|sconti?|vendita|buy|buying|shop|shops|store|stores|malls?|products?|prices?|offers?|discounts?|sale|gifts?)\b/i;

/** Vocabolario dei luoghi/attrazioni (la richiesta chiede la guida). */
const RE_INTENTO_GUIDA_PINO =
  /\b(muse[oi]|monument[oi]|attrazion[ei]|cosa vedere|luoghi da visitare|luoghi da vedere|visitare|palazz[oi]|castell[oi]|chies[ae]|teatr[oi]|biblioteca|archivio|borg[oh]i?|dintorni|centro storico|festival|mostre|parco|itinerario|turistic[oa]|museums?|monuments?|attractions?|things to see|places to visit|visit|palaces?|castles?|churches|theatres?|libraries|archives?|villages?|surroundings|historic center|historic centre|exhibitions?|parks?|itinerary|tourism|tourist|archaeological|amphitheat(?:re|er)s?|ruins?|sites?)\b/i;

/**
 * Parchi e aree: le attrazioni non sono più un catalogo del sito, quindi una
 * domanda sui parchi va ai dati territorio (`searchTerritorio`) e non alla
 * guida Attrazioni. Un parco nominato dal catalogo resta gestito da
 * `isAttractionNameQuery`.
 */
const RE_PARCHI_PINO = /\b(?:parco|parchi|parks?)\b/i;

/** Richiesta che nomina parchi o aree: va ai dati territorio, non alla guida. */
export function richiestaParchiPino(query: string): boolean {
  return RE_PARCHI_PINO.test(String(query ?? ""));
}

/**
 * Termini di territorio, filiere, certificazioni, cultura e portale: sempre
 * risposta AI. Comprende i borghi, la storia e le tradizioni comunitarie
 * (arbëreshë, grecanici, Magna Grecia), gli itinerari e la stagionalità dei
 * raccolti: sono la conoscenza che solo la generazione discorsiva può dare.
 * Meteo, farmacie, parcheggi, orari e attrazioni del planner restano fuori,
 * esclusi a monte in `isRichiestaChefSommelierOTerritorio`.
 */
const RE_TERRITORIO_CHEF_PINO =
  /\b(?:calabri\w*|comun[ei]|borgo|borghi|territorio|filier[ae]|dop|igp|pat|de\.?co|denominazion\w*|radici\s?scan|portale|sito|esplor\w*|sila|aspromonte|pollino|tropea|castrovillari|morano|mormanno|civita|saracena|rocca imperiale|rotonda|corigliano|vitign\w*|magliocco|gaglioppo|cir[oò]|ricett\w*|piatt\w* tipic\w*|cucin\w*|ingredient\w*|abbinament\w*|vitigni?|nduja|fileja|stocco|parch[ie]|cultur\w*|stori\w*|tradizion\w*|arb[eë]resh\w*|grecanic\w*|griko|magna grecia|itinerar\w*|stagion\w*|raccolt\w*|dialett\w*|santuar\w*|abbazi[ae]|monaster\w*|villages?|history|culture|traditions?|itinerar(?:y|ies))\b/i;

/**
 * Domanda su ricette, cucina, abbinamenti cibo-vino, vitigni, territorio,
 * parchi, comuni, filiere, DOP/IGP/PAT o esplorazione del portale.
 * Queste richieste passano sempre alla generazione AI completa, senza i blocchi
 * deterministici di «nessun risultato».
 */
export function isRichiestaChefSommelierOTerritorio(testo: string): boolean {
  // Una chip blu tradotta vale come la chip italiana: stesso instradamento.
  const q = canonicalizzaChipPino(String(testo ?? ""));
  if (isWeatherQuery(q) || isPharmacyQuery(q) || RE_ORARI_PARCHEGGI_CHEF.test(q)) return false;
  return (
    richiestaCucinaPino(q) ||
    richiestaAbbinamentoVinoPino(q) ||
    richiestaParchiPino(q) ||
    // Escursioni, trekking, sentieri, weekend nei parchi e «luoghi da
    // visitare in Calabria» passano alla Guida Naturalistica di Pino.
    richiedeItinerarioNaturalisticoPino(q) ||
    // Mare e costa hanno un riconoscimento esplicito: «un itinerario al mare»
    // non deve mai finire sul catalogo né su un'escursione in montagna.
    richiedeItinerarioMarinoPino(q) ||
    RE_TERRITORIO_CHEF_PINO.test(q)
  );
}

type RegolaRoutingPino = {
  dominio: DominioRoutingPino;
  /** Etichetta stabile della regola, utile nei log e nei test. */
  motivo: string;
  quando: (query: string) => boolean;
};

/**
 * Regole in ordine di priorità: la prima che corrisponde decide il dominio.
 *
 * Era una catena di `if` dentro l'orchestratore, con l'ordine implicito nella
 * posizione delle righe. Qui l'ordine è l'array, e aggiungere un dominio
 * significa aggiungere una riga invece di cercare il punto giusto in 3800
 * righe di codice.
 */
export const REGOLE_ROUTING_PINO: readonly RegolaRoutingPino[] = [
  { dominio: "cinema", motivo: "richiesta_cinema", quando: richiestaCinemaPino },
  {
    dominio: "attrazioni",
    motivo: "turismo_territorio",
    quando: richiestaTurismoOTerritorioPino,
  },
  {
    dominio: "prodotti",
    motivo: "contesto_acquisto",
    quando: (query) => RE_CONTESTO_ACQUISTO_PINO.test(String(query ?? "")),
  },
  {
    dominio: "eventi",
    motivo: "richiesta_eventi",
    quando: (query) => RE_RICHIESTA_EVENTI_PINO.test(normalizza(query)),
  },
  {
    dominio: "prodotti",
    motivo: "prodotto_commerciale",
    quando: richiestaProdottoCommercialePino,
  },
  {
    dominio: "attrazioni",
    motivo: "intento_guida",
    quando: (query) =>
      RE_INTENTO_GUIDA_PINO.test(String(query ?? "")) &&
      !RE_PARCHI_PINO.test(String(query ?? "")) &&
      // «Cosa vedere in Sila», «luoghi da visitare in Calabria»: non sono il
      // catalogo attrazioni ma la Guida Naturalistica con itinerari reali.
      !richiedeItinerarioNaturalisticoPino(String(query ?? "")),
  },
];

/**
 * Dominio deciso per una richiesta, con il motivo che l'ha determinato.
 * `null` quando nessuna regola corrisponde: la richiesta resta generica e la
 * gestisce il resto dell'orchestratore.
 */
const RE_FILIERE_PINO = /\bfilier[ae]\b/;
const RE_TERRITORIO_PINO =
  /\b(?:parch[io]|parco|parks?|dop|igp|pat|produttori|eccellenz[ae]|territorio)\b/;

/**
 * Domanda sul calendario del mese: «Cosa c'è di stagione in Calabria questo
 * mese?». Ha una risposta deterministica (`rispostaStagionalitaPino`) e non
 * deve finire nella corsia Chef né nella ricerca prodotti.
 *
 * Ricette, acquisti, vini, eventi e sagre restano fuori: «una ricetta con i
 * prodotti di stagione» è un turno di cucina, non una lettura del calendario.
 */
const RE_STAGIONALITA_PINO =
  /\b(?:di stagione|in stagione|stagional\w*|raccolt\w*|calendario (?:del mese|di stagionalita|della stagionalita))\b/;
const RE_STAGIONALITA_NON_PERTINENTE =
  /\b(?:ricett\w*|cucin\w*|prepar\w*|abbinament\w*|vin[oi]|negozi[oi]|comprare|compro|acquist\w*|offerte?|sconti?|eventi|sagre?)\b/;

export function richiestaStagionalitaPino(query: string): boolean {
  const q = normalizza(canonicalizzaChipPino(String(query ?? "")));
  if (!q || !RE_STAGIONALITA_PINO.test(q)) return false;
  return !RE_STAGIONALITA_NON_PERTINENTE.test(q);
}

/**
 * Itinerario chiesto a parole («Consigliami un itinerario tra borghi e sapori
 * del Pollino»): appartiene alla Guida Turistica e Territoriale, quindi non va
 * fermato dall'esclusione delle richieste di attrazioni dalla corsia Chef — è
 * proprio lì che vive l'itinerario reale con tappe, territori e sapori.
 */
export function richiestaItinerarioGuidaPino(query: string): boolean {
  const q = normalizza(canonicalizzaChipPino(String(query ?? "")));
  if (!q) return false;
  return /\b(?:itinerari\w*|escursion\w*)\b/.test(q);
}

/**
 * Chip e domande su filiere e territorio: restano sui dati statici di
 * `searchFiliere` / `searchTerritorio` e non passano dal piano prodotti.
 * Le notizie sulle filiere hanno già la precedenza in `index.ts` (`searchNews`).
 */
export function strumentoTerritorioFilierePino(
  query: string
): "searchFiliere" | "searchTerritorio" | null {
  const testo = normalizza(canonicalizzaChipPino(String(query ?? "")));
  if (RE_FILIERE_PINO.test(testo)) return "searchFiliere";
  if (RE_TERRITORIO_PINO.test(testo)) return "searchTerritorio";
  return null;
}

/**
 * Domanda informativa/discorsiva su un contenuto del sito: «Cos'è la Sila?»,
 * «Parlami di filiera», «Spiegami i prodotti DOP», «Come funziona il sito?».
 *
 * Queste richieste NON vogliono schede di attività commerciali: il testo
 * arriva dai contenuti editoriali (territori, filiere, FAQ, pagine).
 *
 * L'apostrofo è già rimosso da `normalizza`, quindi «cos'è» diventa «cose» e
 * «che cos'è» diventa «che cose»: entrambe le forme sono riconosciute.
 */
export function richiestaConoscenzaPino(query: string): boolean {
  const q = normalizza(String(query ?? ""));
  if (!q) return false;

  // «Dove comprare», «mostrami i negozi», «quali produttori» restano nel
  // dominio commerciale: lì le schede sono la risposta giusta.
  if (
    /\b(?:dove|negozi[oi]|attivita|attivita commerciali|aziende|produttori|vendono|vendita|comprare|acquistare|acquisto|prezzi?|offerte?|sconti?|ristoranti?|pizzerie|farmacie|orari|contatti|telefono|indirizzo|cerco|trovami|mostrami)\b/.test(
      q
    )
  ) {
    return false;
  }

  if (/^(?:cose|che cose|cosa e|cosa sono|che cosa e|che cosa sono)\b/.test(q)) return true;
  if (
    /^(?:mi )?(?:puoi )?(?:parlami|parla di|spiegami|spiega|descrivimi|descrivi|dimmi|raccontami|approfondisci)\b/.test(
      q
    )
  ) {
    return true;
  }
  if (/^(?:come funziona|a cosa serve|a che cosa serve)\b/.test(q)) return true;
  if (/^(?:la )?storia (?:di|del|della|dei|degli|delle|de)\b/.test(q)) return true;
  if (/^(?:vorrei|voglio) (?:sapere|capire)\b/.test(q)) return true;
  if (
    /^quali sono\b/.test(q) &&
    /\b(?:dop|igp|pat|prodotti tipici|filiere|territori|parchi|riconoscimenti)\b/.test(q)
  ) {
    return true;
  }
  return false;
}

export function decidiDominioPino(
  query: string
): { dominio: DominioRoutingPino; motivo: string } | null {
  for (const regola of REGOLE_ROUTING_PINO) {
    if (regola.quando(String(query ?? ""))) {
      return { dominio: regola.dominio, motivo: regola.motivo };
    }
  }
  return null;
}
