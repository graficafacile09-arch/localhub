/**
 * Traduce le chiavi italiane di lib/i18n/dictionary-territori.ts in vi, ko, pt, zh, th
 * con google-translate-api-x (stesso motore di genera-dizionari-7-lingue.mjs).
 *
 * Scrive lib/i18n/dictionary-territori-{lingua}.ts. Le traduzioni sono salvate
 * in .traduzioni-territori.cache.json così un'interruzione non perde lavoro.
 *
 * Uso: node scripts/genera-territori-5-lingue.mjs [lingua ...]
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const { translate } = require("google-translate-api-x");

const CARTELLA = "lib/i18n";
const CACHE = ".traduzioni-territori.cache.json";
const PAUSA_API_MS = 2500;
const PAUSA_429_MS = 60000;
const GOOGLE_LINGUE = { vi: "vi", ko: "ko", pt: "pt", zh: "zh-CN", th: "th" };
const LINGUE_DEFAULT = Object.keys(GOOGLE_LINGUE);

function carica(file) {
  const sorgente = fs.readFileSync(file, "utf8");
  const js = ts.transpileModule(sorgente, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const modulo = { exports: {} };
  new Function("exports", "require", "module", js)(modulo.exports, require, modulo);
  return modulo.exports;
}

const { DIZIONARIO_TERRITORI } = carica(path.join(CARTELLA, "dictionary-territori.ts"));
const chiavi = Object.keys(DIZIONARIO_TERRITORI);
console.log(`Chiavi territori: ${chiavi.length}`);

let cache = {};
try {
  if (fs.existsSync(CACHE)) cache = JSON.parse(fs.readFileSync(CACHE, "utf8"));
} catch {
  console.warn("Cache territori illeggibile: si riparte da zero.");
}

function salvaCache() {
  fs.writeFileSync(`${CACHE}.tmp`, JSON.stringify(cache));
  fs.renameSync(`${CACHE}.tmp`, CACHE);
}

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

async function traduciVoce(testo, lingua) {
  for (let tentativo = 1; tentativo <= 12; tentativo++) {
    try {
      const r = await translate(testo, { from: "it", to: GOOGLE_LINGUE[lingua] });
      return r.text;
    } catch (errore) {
      const msg = String(errore?.message ?? errore);
      if (msg.includes("429") || msg.includes("Too Many Requests")) await pausa(PAUSA_429_MS);
      else await pausa(PAUSA_API_MS * tentativo);
    }
  }
  throw new Error(`Traduzione non riuscita (${lingua}): ${testo.slice(0, 60)}`);
}

function scrivi(lingua, mappa) {
  const righe = Object.entries(mappa).map(
    ([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`,
  );
  const contenuto =
    `export const DIZIONARIO_TERRITORI_${lingua.toUpperCase()}: Record<string, string> = {\n` +
    righe.join("\n") +
    "\n};\n";
  fs.writeFileSync(path.join(CARTELLA, `dictionary-territori-${lingua}.ts`), contenuto);
  console.log(`Scritto dictionary-territori-${lingua}.ts (${Object.keys(mappa).length} voci)`);
}

const lingue = process.argv.slice(2).length ? process.argv.slice(2) : LINGUE_DEFAULT;
for (const lingua of lingue) {
  if (!GOOGLE_LINGUE[lingua]) throw new Error(`Lingua non supportata: ${lingua}`);
  cache[lingua] ??= {};
  const mancanti = chiavi.filter((k) => !cache[lingua][k]);
  console.log(`── ${lingua}: ${mancanti.length} voci da tradurre`);
  for (let i = 0; i < mancanti.length; i++) {
    cache[lingua][mancanti[i]] = await traduciVoce(mancanti[i], lingua);
    if ((i + 1) % 10 === 0 || i === mancanti.length - 1) {
      salvaCache();
      console.log(`   ${i + 1}/${mancanti.length}`);
    }
    await pausa(PAUSA_API_MS);
  }
  scrivi(lingua, Object.fromEntries(chiavi.map((k) => [k, cache[lingua][k]])));
}
