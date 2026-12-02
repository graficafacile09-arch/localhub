/**
 * Verifica che ogni dizionario di lingua contenga tutte le chiavi italiane.
 *
 * Uso: node --experimental-strip-types --import ./tests/support/hook-pino.mjs scripts/verifica-traduzioni.mjs
 *
 * Esce con codice 1 se una lingua ha chiavi mancanti rispetto all'italiano.
 */
import { DIZIONARIO } from "../lib/i18n/dictionary.ts";
import { DIZIONARIO_FR } from "../lib/i18n/dictionary-fr.ts";
import { DIZIONARIO_ES } from "../lib/i18n/dictionary-es.ts";
import { DIZIONARIO_DE } from "../lib/i18n/dictionary-de.ts";

const lingue = {
  en: DIZIONARIO,
  fr: DIZIONARIO_FR,
  es: DIZIONARIO_ES,
  de: DIZIONARIO_DE,
};

const chiaviItaliane = Object.keys(DIZIONARIO);
let totaleMancanti = 0;

for (const [lingua, dizionario] of Object.entries(lingue)) {
  const mancanti = chiaviItaliane.filter((k) => !(k in dizionario));
  totaleMancanti += mancanti.length;
  console.log(`${lingua}: ${Object.keys(dizionario).length} chiavi, ${mancanti.length} mancanti`);
  for (const k of mancanti.slice(0, 20)) console.log(`   - ${JSON.stringify(k).slice(0, 100)}`);
}

if (totaleMancanti > 0) {
  console.error(`\nErrore: ${totaleMancanti} chiavi mancanti in totale.`);
  process.exit(1);
}
console.log("\nOK: nessuna chiave mancante in tutte le lingue.");
