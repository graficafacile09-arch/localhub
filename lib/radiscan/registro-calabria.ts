/**
 * Registro locale delle eccellenze calabresi.
 *
 * Serve a riconoscere subito un prodotto calabrese e il suo schema di qualità,
 * senza attendere la ricerca esterna. NON sostituisce la verifica documentale
 * su eAmbrosia (`radiscan_fonti`): dice «questo nome appartiene al registro
 * locale», non «questa denominazione è registrata» in modo autonomo.
 *
 * Voci tratte da: eAmbrosia/Regione Calabria (DOP, IGP), MASAF (vini DOC/DOCG/IGT),
 * ARSAC (PAT, vini), Fondazione Slow Food (Presìdi). Il PAT copre solo le voci
 * confermate dalle fonti, non l'intero elenco regionale di 270 prodotti.
 */

import type { SchemaQualita } from "./fonti";

export type RegistroEccellenza =
  | "eAmbrosia"
  | "Slow Food"
  | "PAT MASAF"
  | "De.Co."
  | "Registro vini DOC/DOCG/IGT";

export interface EccellenzaCalabrese {
  nome: string;
  sigla: SchemaQualita | "Presidio" | "DOC";
  registro: RegistroEccellenza;
  /** Parole alternative con cui il prodotto compare in etichetta. */
  alias?: readonly string[];
  /** Numero di registrazione eAmbrosia (es. PDO-IT-1568), solo se confermato dalla fonte. */
  codiceEAmbrosia?: string;
}

/** Campi del riconoscimento in cui cercare il nome di un'eccellenza. */
export interface CampiRicercaRegistro {
  prodotto?: string | null;
  denominazioneProposta?: string | null;
  certificazioni?: readonly (string | null | undefined)[] | null;
  testoOcr?: string | null;
}

/** Sigle di diciture generiche lette in etichetta, senza nome prodotto. */
export type DicituraCertificazione = "PAT" | "PRESIDIO" | "BIO" | "DECO";

const EAMBROSIA = "eAmbrosia" as const;
const SLOW_FOOD = "Slow Food" as const;
const PAT = "PAT MASAF" as const;
const VINI = "Registro vini DOC/DOCG/IGT" as const;

export const REGISTRO_CALABRIA: readonly EccellenzaCalabrese[] = [
  // DOP — salumi
  { nome: "Capocollo di Calabria", sigla: "DOP", registro: EAMBROSIA, alias: ["Capicollo di Calabria"], codiceEAmbrosia: "PDO-IT-1570" },
  { nome: "Pancetta di Calabria", sigla: "DOP", registro: EAMBROSIA, codiceEAmbrosia: "PDO-IT-1567" },
  { nome: "Salsiccia di Calabria", sigla: "DOP", registro: EAMBROSIA, codiceEAmbrosia: "PDO-IT-1568" },
  { nome: "Soppressata di Calabria", sigla: "DOP", registro: EAMBROSIA, codiceEAmbrosia: "PDO-IT-1569" },
  // DOP — formaggi
  { nome: "Caciocavallo Silano", sigla: "DOP", registro: EAMBROSIA, codiceEAmbrosia: "PDO-IT-0003" },
  { nome: "Pecorino Crotonese", sigla: "DOP", registro: EAMBROSIA, codiceEAmbrosia: "PDO-IT-1111" },
  { nome: "Pecorino del Monte Poro", sigla: "DOP", registro: EAMBROSIA, codiceEAmbrosia: "PDO-IT-02420" },
  // DOP — oli
  { nome: "Olio extravergine di oliva Alto Crotonese", sigla: "DOP", registro: EAMBROSIA },
  { nome: "Olio extravergine di oliva Bruzio", sigla: "DOP", registro: EAMBROSIA, codiceEAmbrosia: "PDO-IT-1518" },
  { nome: "Olio extravergine di oliva Lametia", sigla: "DOP", registro: EAMBROSIA, codiceEAmbrosia: "PDO-IT-0068" },
  // DOP — agrumi, frutta, altro
  { nome: "Bergamotto di Reggio Calabria - Olio essenziale", sigla: "DOP", registro: EAMBROSIA, alias: ["Bergamotto di Reggio Calabria"], codiceEAmbrosia: "PDO-IT-0105" },
  { nome: "Cedro di Santa Maria del Cedro", sigla: "DOP", registro: EAMBROSIA, codiceEAmbrosia: "PDO-IT-02847" },
  { nome: "Fichi di Cosenza", sigla: "DOP", registro: EAMBROSIA, codiceEAmbrosia: "PDO-IT-0682" },
  { nome: "Liquirizia di Calabria", sigla: "DOP", registro: EAMBROSIA, codiceEAmbrosia: "PDO-IT-0644" },
  // IGP
  { nome: "Cipolla Rossa di Tropea Calabria", sigla: "IGP", registro: EAMBROSIA, alias: ["Cipolla di Tropea", "Cipolla rossa di Tropea"], codiceEAmbrosia: "PGI-IT-0369" },
  { nome: "Clementine di Calabria", sigla: "IGP", registro: EAMBROSIA, alias: ["Clementina di Calabria"], codiceEAmbrosia: "PGI-IT-1548" },
  { nome: "Limone di Rocca Imperiale", sigla: "IGP", registro: EAMBROSIA, codiceEAmbrosia: "PGI-IT-0818" },
  { nome: "Patata della Sila", sigla: "IGP", registro: EAMBROSIA, alias: ["Patate della Sila"], codiceEAmbrosia: "PGI-IT-0643" },
  { nome: "Finocchio di Isola Capo Rizzuto", sigla: "IGP", registro: EAMBROSIA, alias: ["Finocchio di Isola di Capo Rizzuto"] },
  { nome: "Peperoncino di Calabria", sigla: "IGP", registro: EAMBROSIA, codiceEAmbrosia: "PGI-IT-03421" },
  { nome: "Olio di Calabria", sigla: "IGP", registro: EAMBROSIA, codiceEAmbrosia: "PGI-IT-01314" },
  { nome: "Torrone di Bagnara", sigla: "IGP", registro: EAMBROSIA, codiceEAmbrosia: "PGI-IT-1101" },
  // Vini DOCG / DOC (MASAF)
  { nome: "Cirò Classico", sigla: "DOCG", registro: VINI },
  { nome: "Cirò", sigla: "DOC", registro: VINI, alias: ["Cirò Rosso", "Cirò Bianco", "Cirò Rosato"] },
  { nome: "Bivongi", sigla: "DOC", registro: VINI },
  { nome: "Greco di Bianco", sigla: "DOC", registro: VINI },
  { nome: "Lamezia", sigla: "DOC", registro: VINI, alias: ["Lametia"] },
  { nome: "Melissa", sigla: "DOC", registro: VINI },
  { nome: "Sant'Anna di Isola Capo Rizzuto", sigla: "DOC", registro: VINI, alias: ["S. Anna di Isola Capo Rizzuto"] },
  { nome: "Savuto", sigla: "DOC", registro: VINI },
  { nome: "Scavigna", sigla: "DOC", registro: VINI },
  { nome: "Terre di Cosenza", sigla: "DOC", registro: VINI },
  // Vini IGT (MASAF)
  { nome: "Val di Neto", sigla: "IGT", registro: VINI },
  { nome: "Lipuda", sigla: "IGT", registro: VINI },
  { nome: "Costa Viola", sigla: "IGT", registro: VINI },
  { nome: "Locride", sigla: "IGT", registro: VINI },
  { nome: "Palizzi", sigla: "IGT", registro: VINI },
  { nome: "Pellaro", sigla: "IGT", registro: VINI },
  { nome: "Scilla", sigla: "IGT", registro: VINI },
  { nome: "Arghillà", sigla: "IGT", registro: VINI },
  { nome: "Valdamato", sigla: "IGT", registro: VINI },
  // PAT (voci confermate dalle fonti ufficiali regionali)
  { nome: "Pecorino del Pollino", sigla: "PAT", registro: PAT },
  { nome: "'Nduja di Spilinga", sigla: "PAT", registro: PAT, alias: ["'Nduia", "Nduja"] },
  { nome: "Caciocavallo di Ciminà", sigla: "PAT", registro: PAT, alias: ["Caciocavallo Ciminà"] },
  { nome: "Caprino Nicastrese", sigla: "PAT", registro: PAT },
  { nome: "Pecorino della Locride", sigla: "PAT", registro: PAT },
  { nome: "Pecorino della Vallata", sigla: "PAT", registro: PAT },
  { nome: "Moscatello", sigla: "PAT", registro: PAT },
  { nome: "Cupeta di Montepaone", sigla: "PAT", registro: PAT },
  { nome: "Cacioricotta del Pollino", sigla: "PAT", registro: PAT },
  { nome: "Butirro della Sila", sigla: "PAT", registro: PAT },
  { nome: "Fileja", sigla: "PAT", registro: PAT },
  { nome: "Pitta 'mpigliata", sigla: "PAT", registro: PAT },
  { nome: "Ciotaredda", sigla: "PAT", registro: PAT },
  { nome: "Stocco di Mammola", sigla: "PAT", registro: PAT },
  { nome: "Peperone crusco di Senise", sigla: "PAT", registro: PAT, alias: ["Peperoni cruschi di Senise"] },
  { nome: "Olio extra vergine di oliva del Savuto", sigla: "PAT", registro: PAT },
  { nome: "Olio extra vergine di oliva della Locride", sigla: "PAT", registro: PAT },
  { nome: "Olio extra vergine di oliva Colli di Tropea", sigla: "PAT", registro: PAT, alias: ["Colli di Tropea"] },
  // Presìdi Slow Food (Calabria)
  { nome: "Aglio rosa di Nicastro", sigla: "Presidio", registro: SLOW_FOOD, alias: ["Aglio di Nicastro", "Aglio rosa"] },
  { nome: "Pesca tardiva di Magisano", sigla: "Presidio", registro: SLOW_FOOD },
  { nome: "Oliva geracese", sigla: "Presidio", registro: SLOW_FOOD },
  { nome: "Fagioli Pappaluni d'Aspromonte", sigla: "Presidio", registro: SLOW_FOOD, alias: ["Pappaluni d'Aspromonte", "Fagioli Pappaluni"] },
  { nome: "Moscato al governo di Saracena", sigla: "Presidio", registro: SLOW_FOOD, alias: ["Moscato di Saracena", "Saracena Moscato al Governo"] },
  { nome: "Caprini d'Aspromonte", sigla: "Presidio", registro: SLOW_FOOD, alias: ["Caprino d'Aspromonte"] },
  { nome: "Gammune di Belmonte", sigla: "Presidio", registro: SLOW_FOOD },
  { nome: "Suino nero calabrese", sigla: "Presidio", registro: SLOW_FOOD, alias: ["Suino nero di Calabria"] },
  { nome: "Piparelle di Villa San Giovanni", sigla: "Presidio", registro: SLOW_FOOD, alias: ["Piparelle Villa San Giovanni"] },
  { nome: "Melanzana violetta di Longobardi", sigla: "Presidio", registro: SLOW_FOOD, alias: ["Melanzana violetta"] },
  { nome: "Cipolla bianca di Castrovillari", sigla: "Presidio", registro: SLOW_FOOD },
  { nome: "Arancia bionda tardiva di Trebisacce", sigla: "Presidio", registro: SLOW_FOOD },
  { nome: "Pruna di frati di Terranova", sigla: "Presidio", registro: SLOW_FOOD },
  { nome: "Pomodorino siccagno di Zagarise", sigla: "Presidio", registro: SLOW_FOOD, alias: ["Pomodorino siccagno"] },
];

/** Minuscole senza accenti né segni: il confronto è identico per ogni variante. */
export function normalizzaChiaveRegistro(valore: string): string {
  return valore
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

interface VoceIndice {
  chiave: string;
  voce: EccellenzaCalabrese;
}

const INDICE: readonly VoceIndice[] = REGISTRO_CALABRIA.flatMap((voce) =>
  [voce.nome, ...(voce.alias ?? [])].map((nome) => ({
    chiave: normalizzaChiaveRegistro(nome),
    voce,
  }))
).sort((a, b) => b.chiave.length - a.chiave.length);

/** Diciture generiche: ciascuna è una sequenza di parole intera, già normalizzata. */
const DICITURE: ReadonlyArray<{ chiave: string; sigla: DicituraCertificazione }> = [
  { chiave: "presidio slow food", sigla: "PRESIDIO" },
  { chiave: "prodotto agroalimentare tradizionale", sigla: "PAT" },
  { chiave: "pat", sigla: "PAT" },
  { chiave: "agricoltura biologica", sigla: "BIO" },
  { chiave: "biologico", sigla: "BIO" },
  { chiave: "bio", sigla: "BIO" },
  { chiave: "de co", sigla: "DECO" },
  { chiave: "denominazione comunale", sigla: "DECO" },
];

function contieneIntero(padded: string, chiave: string): boolean {
  return chiave.length > 0 && padded.includes(` ${chiave} `);
}

/** Testi dei campi nell'ordine di priorità: il nome prodotto vince sugli altri. */
function testiDaCampi(input: string | CampiRicercaRegistro | null | undefined): string[] {
  if (typeof input === "string") return [input];
  if (!input) return [];
  return [
    input.prodotto,
    input.denominazioneProposta,
    ...(input.certificazioni ?? []),
    input.testoOcr,
  ].filter((valore): valore is string => typeof valore === "string" && valore.trim() !== "");
}

/**
 * Cerca nel registro locale. Accetta un testo oppure i campi del riconoscimento
 * (prodotto, denominazione, certificazioni, testo OCR). Restituisce la voce il
 * cui nome o alias compare per intero, con la corrispondenza più lunga vincente
 * all'interno di ciascun campo. Sincrona, nessuna rete.
 */
export function cercaNelRegistroCalabria(
  input: string | CampiRicercaRegistro | null | undefined
): EccellenzaCalabrese | null {
  for (const testo of testiDaCampi(input)) {
    const chiave = normalizzaChiaveRegistro(testo);
    if (chiave === "") continue;
    const padded = ` ${chiave} `;
    for (const { chiave: nome, voce } of INDICE) {
      if (contieneIntero(padded, nome)) return voce;
    }
  }
  return null;
}

/**
 * Riconosce le diciture generiche di certificazione lette in etichetta
 * («Presidio Slow Food», «PAT», «Agricoltura Biologica», «De.Co.»).
 * Usare solo se `cercaNelRegistroCalabria` non ha trovato una voce precisa.
 */
export function cercaDicituraCertificazione(
  input: string | CampiRicercaRegistro | null | undefined
): DicituraCertificazione | null {
  for (const testo of testiDaCampi(input)) {
    const padded = ` ${normalizzaChiaveRegistro(testo)} `;
    for (const { chiave, sigla } of DICITURE) {
      if (contieneIntero(padded, chiave)) return sigla;
    }
  }
  return null;
}
