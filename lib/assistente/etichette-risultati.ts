/**
 * Pino — etichette dei risultati.
 *
 * I conteggi mostrati sotto le card devono seguire la lingua della risposta:
 * il testo della risposta è già localizzato dal server, quindi anche queste
 * etichette leggono la stessa lingua invece di restare fisse in italiano.
 * Modulo puro, senza dipendenze: lo usa il client e lo verificano i test.
 */

export type PinoLinguaEtichette = "it" | "en" | "fr" | "de" | "es" | "pl" | "cs";

const PRODOTTI_TROVATI: Record<PinoLinguaEtichette, [string, string]> = {
  it: ["prodotto trovato", "prodotti trovati"],
  en: ["product found", "products found"],
  fr: ["produit trouvé", "produits trouvés"],
  de: ["Produkt gefunden", "Produkte gefunden"],
  es: ["producto encontrado", "productos encontrados"],
  pl: ["znaleziony produkt", "znalezione produkty"],
  cs: ["nalezený produkt", "nalezené produkty"],
};

const NEGOZI_TROVATI: Record<PinoLinguaEtichette, [string, string]> = {
  it: ["negozio trovato", "negozi trovati"],
  en: ["store found", "stores found"],
  fr: ["boutique trouvée", "boutiques trouvées"],
  de: ["Geschäft gefunden", "Geschäfte gefunden"],
  es: ["tienda encontrada", "tiendas encontradas"],
  pl: ["znaleziony sklep", "znalezione sklepy"],
  cs: ["nalezený obchod", "nalezené obchody"],
};

/** "1 prodotto trovato" / "1 product found" / "1 produit trouvé" / ... */
export function etichettaProdottiTrovatiPino(
  n: number,
  lingua: PinoLinguaEtichette = "it"
): string {
  const [singolare, plurale] = PRODOTTI_TROVATI[lingua] ?? PRODOTTI_TROVATI.it;
  return `${n} ${n === 1 ? singolare : plurale}`;
}

/** "1 negozio trovato" / "1 store found" / "1 boutique trouvée" / ... */
export function etichettaNegoziTrovatiPino(
  n: number,
  lingua: PinoLinguaEtichette = "it"
): string {
  const [singolare, plurale] = NEGOZI_TROVATI[lingua] ?? NEGOZI_TROVATI.it;
  return `${n} ${n === 1 ? singolare : plurale}`;
}
