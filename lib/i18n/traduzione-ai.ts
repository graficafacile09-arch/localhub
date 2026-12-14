/**
 * Traduzione automatica dei testi dinamici non presenti nei dizionari statici.
 *
 * Chiave di cache = hash(lingua + testo). Il client la salva in localStorage;
 * il server (app/api/traduzione) la mantiene in memoria per istanza. Con
 * lingua "it" non parte mai alcuna chiamata: il testo è già in italiano.
 */

export const LINGUE_AI = ["en", "fr", "de", "es", "pl", "cs", "ro", "vi", "ko", "pt", "zh", "th"] as const;
export type LinguaAI = (typeof LINGUE_AI)[number];

/** Hash FNV-1a a 64 bit (due accumulatori): stabile tra client e server. */
export function hashTraduzione(lingua: string, testo: string): string {
  const sorgente = `${lingua}\u0001${testo}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < sorgente.length; i++) {
    const c = sorgente.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ c, 0x85ebca6b);
  }
  return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}

const PREFISSO_LOCALE = "radiscan-tr-v1:";
const cacheLocale = new Map<LinguaAI, Map<string, string>>();

function mappaLingua(lingua: LinguaAI): Map<string, string> {
  let mappa = cacheLocale.get(lingua);
  if (mappa) return mappa;
  mappa = new Map<string, string>();
  try {
    const grezzo = typeof localStorage !== "undefined" ? localStorage.getItem(PREFISSO_LOCALE + lingua) : null;
    if (grezzo) {
      const salvate = JSON.parse(grezzo) as Record<string, string>;
      for (const [hash, testo] of Object.entries(salvate)) mappa.set(hash, testo);
    }
  } catch {
    // localStorage non disponibile o corrotto: si ritraduce, nessun errore.
  }
  cacheLocale.set(lingua, mappa);
  return mappa;
}

/** Traduzione già in cache per questo testo, oppure null. */
export function traduzioneCache(testo: string, lingua: LinguaAI): string | null {
  return mappaLingua(lingua).get(hashTraduzione(lingua, testo)) ?? null;
}

function salvaLocale(lingua: LinguaAI): void {
  try {
    if (typeof localStorage === "undefined") return;
    const oggetto = Object.fromEntries(mappaLingua(lingua));
    localStorage.setItem(PREFISSO_LOCALE + lingua, JSON.stringify(oggetto));
  } catch {
    // Quota piena o storage disabilitato: la cache resta in memoria.
  }
}

/**
 * Chiede al server le traduzioni dei testi mancanti, le salva in cache e le
 * restituisce come mappa testo → traduzione. In caso di errore restituisce {}.
 */
export async function richiediTraduzioni(
  lingua: LinguaAI,
  testi: string[],
): Promise<Record<string, string>> {
  try {
    const risposta = await fetch("/api/traduzione", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lingua, testi }),
    });
    if (!risposta.ok) return {};
    const dati = (await risposta.json()) as { traduzioni?: Record<string, string> };
    const traduzioni = dati.traduzioni ?? {};
    const mappa = mappaLingua(lingua);
    for (const [testo, tradotto] of Object.entries(traduzioni)) {
      mappa.set(hashTraduzione(lingua, testo), tradotto);
    }
    salvaLocale(lingua);
    return traduzioni;
  } catch {
    return {};
  }
}
