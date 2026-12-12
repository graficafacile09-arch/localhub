/**
 * Traduce le chiavi italiane di lib/i18n/dictionary-territori.ts in vi, ko, pt, zh, th
 * con google-translate-api-x (stesso motore di genera-dizionari-7-lingue.mjs).
 *
 * Scrive lib/i18n/dictionary-territori-{lingua}.ts. Le traduzioni sono salvate
 * in .traduzioni-territori.cache.json così un'interruzione non perde lavoro.
 *
 * Se Google risponde "Too Many Requests" si passa automaticamente a MyMemory
 * (translated.net, nessuna chiave API): i segnaposto restano intatti perché il
 * testo viene tradotto un segmento alla volta. La variabile d'ambiente
 * opzionale MYMEMORY_EMAIL alza la quota giornaliera gratuita.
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
const PAUSA_API_MS = 3500;
const PAUSA_429_MS = 60000;
const PAUSA_FALLBACK_MS = 1200;
const GOOGLE_LINGUE = { vi: "vi", ko: "ko", pt: "pt", zh: "zh-CN", th: "th" };
const LINGUE_DEFAULT = Object.keys(GOOGLE_LINGUE);

/* ── Fallback MyMemory (translated.net) ──────────────────────────────────── */
const MYMEMORY_URL = "https://api.mymemory.translated.net/get";
const MYMEMORY_LINGUE = { vi: "vi", ko: "ko", pt: "pt", zh: "zh-CN", th: "th" };
const MYMEMORY_EMAIL = (process.env.MYMEMORY_EMAIL ?? "").trim();
const MYMEMORY_MAX_BYTE = 450;
const ENTITA = { "&quot;": '"', "&#39;": "'", "&apos;": "'", "&amp;": "&", "&lt;": "<", "&gt;": ">" };

function decodifica(testo) {
  return testo.replace(/&(quot|#39|apos|amp|lt|gt);/g, (m) => ENTITA[m] ?? m);
}

/** Spezza un testo più lungo del limite di MyMemory (~500 byte) senza rompere le parole. */
function spezza(testo, max = MYMEMORY_MAX_BYTE) {
  if (Buffer.byteLength(testo) <= max) return [testo];
  const pezzi = [];
  let corrente = "";
  const aggiungi = (parte) => {
    const unito = corrente ? `${corrente} ${parte}` : parte;
    if (Buffer.byteLength(unito) <= max) {
      corrente = unito;
      return;
    }
    if (corrente) pezzi.push(corrente);
    corrente = "";
    if (Buffer.byteLength(parte) <= max) {
      corrente = parte;
      return;
    }
    for (const parola of parte.split(/\s+/)) {
      const conParola = corrente ? `${corrente} ${parola}` : parola;
      if (Buffer.byteLength(conParola) <= max) corrente = conParola;
      else {
        if (corrente) pezzi.push(corrente);
        corrente = parola;
      }
    }
  };
  for (const frase of testo.split(/(?<=[.!?…;:])\s+/)) aggiungi(frase);
  if (corrente) pezzi.push(corrente);
  return pezzi;
}

async function mymemoryChiamata(testo, lingua) {
  const parametri = new URLSearchParams({
    q: testo,
    langpair: `it|${MYMEMORY_LINGUE[lingua] ?? lingua}`,
  });
  if (MYMEMORY_EMAIL) parametri.set("de", MYMEMORY_EMAIL);
  const risposta = await fetch(`${MYMEMORY_URL}?${parametri}`, {
    signal: AbortSignal.timeout(20000),
  });
  if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`);
  const dati = await risposta.json();
  const tradotto = decodifica(String(dati?.responseData?.translatedText ?? "")).trim();
  const stato = String(dati?.responseStatus ?? "200");
  if (!tradotto || stato !== "200" || tradotto.includes("MYMEMORY WARNING")) {
    throw new Error(`risposta non valida (${stato}) ${dati?.responseDetails ?? ""}`.trim());
  }
  return tradotto;
}

/* ── Endpoint diretto di Google ──────────────────────────────────────────
 * La libreria google-translate-api-x viene bloccata ("Too Many Requests")
 * dopo molte chiamate, mentre l'endpoint pubblico con client=gtx risponde
 * ancora. Stesso motore, quindi stessa resa e stessi segnaposto.
 */
const GOOGLE_DIRETTO_URL = "https://translate.googleapis.com/translate_a/single";

async function traduciDiretto(testo, lingua) {
  const parametri = new URLSearchParams({
    client: "gtx",
    sl: "it",
    tl: GOOGLE_LINGUE[lingua],
    dt: "t",
    q: testo,
  });
  const risposta = await fetch(`${GOOGLE_DIRETTO_URL}?${parametri}`, {
    signal: AbortSignal.timeout(25000),
  });
  if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`);
  const dati = await risposta.json();
  const parti = Array.isArray(dati?.[0]) ? dati[0] : [];
  const tradotto = parti.map((p) => (Array.isArray(p) ? (p[0] ?? "") : "")).join("");
  if (!tradotto.trim()) throw new Error("risposta vuota");
  return tradotto;
}

/** Traduce con MyMemory un testo che contiene segnaposto __Tn__: i segnaposto non vengono inviati. */
async function traduciMyMemory(testo, lingua) {
  let out = "";
  for (const segmento of testo.split(/(__T\d+__)/)) {
    if (!segmento) continue;
    if (/^__T\d+__$/.test(segmento) || !/[A-Za-zÀ-ÿ]/.test(segmento)) {
      out += segmento;
      continue;
    }
    const tradotti = [];
    for (const pezzo of spezza(segmento)) {
      tradotti.push(await mymemoryChiamata(pezzo, lingua));
      await pausa(PAUSA_FALLBACK_MS);
    }
    out += tradotti.join(" ");
  }
  return out;
}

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

/** Protegge variabili {…} e tag HTML con segnaposto __Tn__ prima dell'invio. */
function proteggi(testo) {
  const protetti = [];
  const out = testo.replace(/\{[^}]*\}|<[^>]+>/g, (m) => {
    protetti.push(m);
    return `__T${protetti.length - 1}__`;
  });
  return { out, protetti };
}

function ripristina(testo, protetti) {
  return testo.replace(/__T(\d+)__/g, (_, i) => protetti[Number(i)] ?? "");
}

async function traduciVoce(testoGrezzo, lingua) {
  const { out, protetti } = proteggi(testoGrezzo);
  let googleBloccato = false;

  for (let tentativo = 1; tentativo <= 12; tentativo++) {
    if (!googleBloccato) {
      try {
        const r = await translate(out, { from: "it", to: GOOGLE_LINGUE[lingua] });
        return ripristina(r.text, protetti);
      } catch (errore) {
        const msg = String(errore?.message ?? errore);
        if (msg.includes("429") || msg.includes("Too Many Requests")) {
          googleBloccato = true;
          console.warn("   libreria Google: troppe richieste, passo agli endpoint diretti");
        } else {
          await pausa(PAUSA_API_MS * tentativo);
          continue;
        }
      }
    }

    // Libreria bloccata: prima l'endpoint diretto di Google, poi MyMemory.
    try {
      return ripristina(await traduciDiretto(out, lingua), protetti);
    } catch (errore) {
      console.warn(`   Google diretto tentativo ${tentativo} fallito: ${errore.message}`);
    }
    try {
      return await traduciMyMemory(out, lingua);
    } catch (errore) {
      console.warn(`   MyMemory tentativo ${tentativo} fallito: ${errore.message}`);
      // Dopo qualche giro si riprova la libreria: nel frattempo la quota può essersi liberata.
      if (tentativo % 4 === 0) googleBloccato = false;
      await pausa(PAUSA_429_MS);
    }
  }
  throw new Error(`Traduzione non riuscita (${lingua}): ${testoGrezzo.slice(0, 60)}`);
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
