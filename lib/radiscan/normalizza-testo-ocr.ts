/**
 * RadiciScan — normalizzazione dei nomi prodotto letti dall'OCR.
 *
 * Sull'etichetta un nome va a capo o viene sillabato: l'OCR restituisce
 * "Sal siccia" o "Soppres-sata" invece di "Salsiccia" e "Soppressata".
 * Le spezzature note dei prodotti agroalimentari calabresi e italiani più
 * comuni vengono ricongiunte; il resto del testo non viene modificato.
 */

/**
 * Coppie [prima parte, seconda parte] di nomi che l'OCR spezza in punti
 * tipici. La prima parte è la parte che precede la sillaba spezzata.
 */
const SPEZZATURE_NOTE: ReadonlyArray<readonly [string, string]> = [
  ["Sal", "siccia"],
  ["Soppres", "sata"],
  ["Capo", "collo"],
  ["Cacioca", "vallo"],
  ["Pecor", "ino"],
  ["Peperon", "cino"],
  ["Cipol", "la"],
  ["Berga", "motto"],
  ["Liqui", "rizia"],
  ["Clem", "entine"],
  ["Mosc", "ato"],
  ["Pan", "cetta"],
  ["Guanc", "iale"],
];

/** Escape per usare una stringa come parte di una RegExp. */
function escapeRegExp(valore: string): string {
  return valore.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Ricongiunge una parola spezzata da spazi o da un trattino di a-capo,
 * mantenendo l'iniziale maiuscola della prima parte.
 */
function ricongiungi(testo: string, prima: string, seconda: string): string {
  const schema = new RegExp(
    `\\b${escapeRegExp(prima)}\\s*-?\\s*${escapeRegExp(seconda)}\\b`,
    "gi"
  );
  return testo.replace(schema, (trovato) => {
    const primaLettera = trovato.charAt(0);
    const parola = `${prima}${seconda}`.toLowerCase();
    return primaLettera === primaLettera.toUpperCase()
      ? parola.charAt(0).toUpperCase() + parola.slice(1)
      : parola;
  });
}

/**
 * Restituisce il nome prodotto con le spezzature OCR ricongiunte.
 * Gli spazi multipli vengono ridotti a uno e il testo viene ripulito dai
 * caratteri di controllo. Non inventa parole: applica solo le ricongiunzioni
 * note sopra.
 */
export function normalizzaNomeProdottoRadiciScan(testo: string): string {
  let risultato = testo
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  for (const [prima, seconda] of SPEZZATURE_NOTE) {
    risultato = ricongiungi(risultato, prima, seconda);
  }
  return risultato;
}
