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
  ["Salsiccia", "Sal[\\s-]*s*i[\\s-]*c+[\\s-]*ia"],
  ["Soppressata", "Sop+[\\s-]*r[\\s-]*e[\\s-]*s*[\\s-]*s*[\\s-]*a[\\s-]*t[\\s-]*a"],
  ["Capocollo", "Capo[\\s-]*c+[\\s-]*o[\\s-]*l+[\\s-]*o"],
  ["Caciocavallo", "Cacio[\\s-]*ca[\\s-]*val+o"],
  ["Pecorino", "Pecor[\\s-]*ino"],
  ["Peperoncino", "Peperon[\\s-]*cino"],
  ["Cipolla", "Cipol[\\s-]*la"],
  ["Bergamotto", "Berga[\\s-]*mot+o"],
  ["Liquirizia", "Liqui[\\s-]*rizia"],
  ["Clementine", "Clem[\\s-]*entine"],
  ["Moscato", "Mosc[\\s-]*ato"],
  ["Pancetta", "Pan[\\s-]*c[\\s-]*e+[\\s-]*t+[\\s-]*a"],
  ["Guanciale", "Guanc[\\s-]*iale"],
];

/**
 * Applica una regola: sostituisce ogni occorrenza con la parola canonica,
 * mantenendo l'iniziale maiuscola se la parola letta la aveva.
 */
function applicaRegola(testo: string, canonica: string, sorgente: string): string {
  const schema = new RegExp(`\\b${sorgente}\\b`, "gi");
  return testo.replace(schema, (trovato) =>
    trovato.charAt(0) === trovato.charAt(0).toUpperCase()
      ? canonica
      : canonica.charAt(0).toLowerCase() + canonica.slice(1)
  );
}

/**
 * Restituisce il nome prodotto con le spezzature OCR ricongiunte.
 * Gli spazi multipli vengono ridotti a uno e il testo viene ripulito dai
 * caratteri di controllo.
 */
export function normalizzaNomeProdottoRadiciScan(testo: string): string {
  let risultato = testo
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  for (const [canonica, sorgente] of REGOLE_PRODOTTI) {
    risultato = applicaRegola(risultato, canonica, sorgente);
  }
  return risultato;
}
