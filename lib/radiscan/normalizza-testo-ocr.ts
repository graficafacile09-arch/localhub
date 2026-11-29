/**
 * RadiciScan — normalizzazione dei nomi prodotto letti dall'OCR.
 *
 * Sull'etichetta un nome va a capo, viene sillabato o ha lettere stilizzate:
 * l'OCR restituisce "Sal siccia", "Soppres-sata", "Soppre ata" o "Salsic ia"
 * invece di "Salsiccia" e "Soppressata". Spesso il modello inserisce anche
 * spazi non-breaking (\u00A0), zero-width space (\u200B) o altri separatori
 * invisibili dentro la parola. Per ogni prodotto noto è definita una regola
 * che accetta spazi, trattini e caratteri invisibili tra le sillabe e lettere
 * doppie saltate o duplicate. Il resto del testo non viene modificato e non
 * viene inventata alcuna parola.
 */

/**
 * Spazi Unicode invisibili che i modelli Vision/OCR inseriscono dentro le
 * parole: non-breaking space, spazi tipografici, zero-width space/joiner e
 * byte order mark. Vengono uniformati a uno spazio normale prima delle regex.
 * La sostituzione è uno-a-uno, quindi gli offset restano quelli del testo.
 */
const SPAZI_INVISIBILI = /[\u00A0\u2000-\u200D\uFEFF]/g;

/**
 * [parola canonica, sorgente RegExp]. La sorgente accetta le varianti OCR
 * della parola; la parola canonica viene scritta al suo posto.
 *
 * `[\s-]*` copre spazio, a capo e trattino tra le sillabe; il normalizzatore
 * ha già convertito gli spazi invisibili in spazi normali. Le regole a più
 * parole stanno in fondo, così lavorano solo sul testo rimasto.
 */
const REGOLE_PRODOTTI: ReadonlyArray<readonly [string, string]> = [
  ["Salsiccia", "sal[\\s-]*s?[\\s-]*i[\\s-]*c+[\\s-]*i?a"],
  ["Soppressata", "sop+[\\s-]*r+[\\s-]*e[\\s-]*s*[\\s-]*s*[\\s-]*a[\\s-]*t+[\\s-]*a"],
  ["Capocollo", "capo[\\s-]*c?[\\s-]*o?[\\s-]*l+[\\s-]*o"],
  ["Caciocavallo", "cacio[\\s-]*ca[\\s-]*v+[\\s-]*a[\\s-]*l+[\\s-]*o"],
  ["Pecorino", "pecor[\\s-]*i[\\s-]*n+[\\s-]*o"],
  ["Peperoncino", "peperon[\\s-]*c?[\\s-]*i[\\s-]*n+[\\s-]*o"],
  ["Cipolla", "cipol+[\\s-]*l?[\\s-]*a"],
  ["Bergamotto", "berga[\\s-]*m?[\\s-]*o?[\\s-]*t+[\\s-]*o"],
  ["Liquirizia", "liqui[\\s-]*r?[\\s-]*i[\\s-]*z?[\\s-]*i[\\s-]*a"],
  ["Clementine", "clem[\\s-]*e?[\\s-]*n+[\\s-]*t[\\s-]*i[\\s-]*n[\\s-]*e"],
  ["Moscato", "mosc[\\s-]*a[\\s-]*t+[\\s-]*o"],
  ["Pancetta", "pan[\\s-]*c?[\\s-]*e[\\s-]*t+[\\s-]*a"],
  ["Guanciale", "guanc[\\s-]*i[\\s-]*a[\\s-]*l[\\s-]*e"],
  ["Nduja", "n[\\s-]*d+[\\s-]*u[\\s-]*j[\\s-]*a"],
  ["Salsiccia di Calabria", "salsiccia[\\s-]*d[\\s-]*i[\\s-]*calabria"],
  ["Soppressata di Calabria", "soppressata[\\s-]*d[\\s-]*i[\\s-]*calabria"],
];

/** Uniforma gli spazi invisibili a spazi normali, in modo uno-a-uno. */
function uniformaSpaziInvisibili(testo: string): string {
  return testo.replace(SPAZI_INVISIBILI, " ");
}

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
  const pulito = uniformaSpaziInvisibili(testo)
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
  let risultato = uniformaSpaziInvisibili(testo);
  for (const [canonica, sorgente] of REGOLE_PRODOTTI) {
    risultato = applicaRegola(risultato, canonica, sorgente);
  }
  return risultato;
}

/**
 * Chiavi che contengono indirizzi: non vanno mai riscritte, altrimenti un link
 * a una pagina ufficiale (es. `.../salsiccia-di-calabria-dop`) si rompe.
 */
const CHIAVE_URL = /url/i;

/** Un valore che è un indirizzo non è testo OCR: si lascia identico. */
const VALORE_URL = /^(?:[a-z][a-z0-9+.-]*:\/\/|\/\/|\/|mailto:|tel:)/i;

/**
 * Normalizza ricorsivamente ogni stringa di un oggetto (o array) senza mutare
 * l'originale. Le chiavi e i valori non stringa restano invariati, così la
 * funzione può essere applicata all'intero esito di RadiciScan, incluso quello
 * letto dalla cache, e a ogni evento progressivo. Le stringhe conservano a capo
 * e spazi; gli indirizzi (URL, link) restano intatti.
 */
export function normalizzaOggettoRisultatoRadiciScan<T>(valore: T): T {
  if (typeof valore === "string") {
    return (VALORE_URL.test(valore) ? valore : applicaRegoleProdotti(valore)) as T;
  }
  if (Array.isArray(valore)) {
    return valore.map((voce) => normalizzaOggettoRisultatoRadiciScan(voce)) as T;
  }
  if (valore !== null && typeof valore === "object") {
    const copia: Record<string, unknown> = {};
    for (const [chiave, voce] of Object.entries(valore)) {
      copia[chiave] = CHIAVE_URL.test(chiave)
        ? voce
        : normalizzaOggettoRisultatoRadiciScan(voce);
    }
    return copia as T;
  }
  return valore;
}
