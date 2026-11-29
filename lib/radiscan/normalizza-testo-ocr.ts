/**
 * RadiciScan — normalizzazione dei nomi prodotto letti dall'OCR.
 *
 * Sull'etichetta un nome va a capo, viene sillabato o ha lettere stilizzate:
 * l'OCR restituisce "Sal siccia", "Soppres-sata", "Soppre ata" o "Salsic ia"
 * invece di "Salsiccia" e "Soppressata". Per ogni prodotto noto è definita
 * una regola che accetta spazi o trattini tra le sillabe e lettere doppie
 * saltate o duplicate. Il resto del testo non viene modificato e non viene
 * inventata alcuna parola.
 */

/**
 * [parola canonica, sorgente RegExp]. La sorgente accetta le varianti OCR
 * della parola; la parola canonica viene scritta al suo posto.
 */
const REGOLE_PRODOTTI: ReadonlyArray<readonly [string, string]> = [
  ["Salsiccia", "sal[\\s-]*s?[\\s-]*i[\\s-]*c+[\\s-]*i?a"],
  ["Soppressata", "sop+[\\s-]*r+[\\s-]*e[\\s-]*s*[\\s-]*s*[\\s-]*a[\\s-]*t+[\\s-]*a"],
  ["Capocollo", "capo[\\s-]*c?[\\s-]*ol+o"],
  ["Caciocavallo", "cacio[\\s-]*ca[\\s-]*val+o"],
  ["Pecorino", "pecor[\\s-]*ino"],
  ["Peperoncino", "peperon[\\s-]*c?[\\s-]*ino"],
  ["Cipolla", "cipol[\\s-]*l?[\\s-]*a"],
  ["Bergamotto", "berga[\\s-]*mot+o"],
  ["Liquirizia", "liqui[\\s-]*rizia"],
  ["Clementine", "clem[\\s-]*entine"],
  ["Moscato", "mosc[\\s-]*ato"],
  ["Pancetta", "pan[\\s-]*c?[\\s-]*e[\\s-]*t+[\\s-]*a"],
  ["Guanciale", "guanc[\\s-]*iale"],
];

/**
 * Applica una regola: sostituisce ogni occorrenza con la parola canonica.
 * La maiuscola iniziale viene mantenuta se la parola letta la aveva oppure
 * se la parola si trova all'inizio del testo (nome prodotto in apertura).
 */
function applicaRegola(testo: string, canonica: string, sorgente: string): string {
  const schema = new RegExp(`\\b${sorgente}\\b`, "gi");
  return testo.replace(schema, (trovato, offset: number) => {
    const inizioTesto = offset === 0;
    const maiuscola = trovato.charAt(0) === trovato.charAt(0).toUpperCase();
    return inizioTesto || maiuscola
      ? canonica
      : canonica.charAt(0).toLowerCase() + canonica.slice(1);
  });
}

/**
 * Restituisce il nome prodotto con le spezzature OCR ricongiunte.
 * Gli spazi multipli vengono ridotti a uno e il testo viene ripulito dai
 * caratteri di controllo.
 */
export function normalizzaNomeProdottoRadiciScan(testo: string): string {
  const pulito = testo
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return applicaRegoleProdotti(pulito);
}

/**
 * Applica tutte le regole di ricongiungimento senza modificare il layout del
 * testo (a capo, spazi). Usata sui testi lunghi, come l'OCR completo.
 */
function applicaRegoleProdotti(testo: string): string {
  let risultato = testo;
  for (const [canonica, sorgente] of REGOLE_PRODOTTI) {
    risultato = applicaRegola(risultato, canonica, sorgente);
  }
  return risultato;
}

/**
 * Normalizza ricorsivamente ogni stringa di un oggetto (o array) senza mutare
 * l'originale. Le chiavi e i valori non stringa restano invariati, così la
 * funzione può essere applicata all'intero esito di RadiciScan, incluso quello
 * letto dalla cache. Le stringhe conservano a capo e spazi.
 */
export function normalizzaOggettoRisultatoRadiciScan<T>(valore: T): T {
  if (typeof valore === "string") {
    return applicaRegoleProdotti(valore) as T;
  }
  if (Array.isArray(valore)) {
    return valore.map((voce) => normalizzaOggettoRisultatoRadiciScan(voce)) as T;
  }
  if (valore !== null && typeof valore === "object") {
    const copia: Record<string, unknown> = {};
    for (const [chiave, voce] of Object.entries(valore)) {
      copia[chiave] = normalizzaOggettoRisultatoRadiciScan(voce);
    }
    return copia as T;
  }
  return valore;
}
