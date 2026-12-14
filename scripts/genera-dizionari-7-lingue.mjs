/**
 * Genera `lib/i18n/dictionary-{pl,cs,ro,vi,ko,pt,zh,th}.ts` a partire dalle chiavi
 * italiane del dizionario (`DIZIONARIO` in `lib/i18n/dictionary.ts`).
 *
 * Traduzione via Google Translate (google-translate-api-x, nessuna chiave API).
 * Ogni blocco tradotto viene salvato nella cache `.traduzioni-7lingue.cache.json`
 * subito dopo la risposta: se il processo si interrompe, la ripartenza riprende
 * dalle voci mancanti senza rifare le chiamate già fatte.
 *
 * - Pausa di 4,5 secondi tra una chiamata API e l'altra.
 * - Su errore 429 (limite di quota) attende 60 secondi e riprova senza interrompersi.
 * - Se Google risponde "Too Many Requests" si passa automaticamente a MyMemory
 *   (translated.net, nessuna chiave API). Il testo viene tradotto un segmento
 *   alla volta, così i segnaposto __Tn__ restano intatti. La variabile
 *   d'ambiente opzionale MYMEMORY_EMAIL alza la quota giornaliera gratuita.
 * - Appena una lingua è completa in cache, scrive subito il suo file
 *   `dictionary-<lingua>.ts`. Le lingue incomplete hanno un file segnaposto vuoto,
 *   così il build compila anche prima che la traduzione sia terminata.
 *
 * Nomi di luoghi, prodotti e sigle (DOP, IGP, PAT, DOC, DOCG, De.Co.) restano
 * invariati: il glossario viene passato al modello e, dopo la traduzione, ogni
 * voce che contiene un nome protetto viene verificata.
 *
 * Uso: node scripts/genera-dizionari-7-lingue.mjs [lingua ...]
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const { translate } = require("google-translate-api-x");

const CARTELLA = "lib/i18n";
const CACHE = ".traduzioni-7lingue.cache.json";
const PAUSA_API_MS = 1200;
const PAUSA_429_MS = 20000;
const PAUSA_FALLBACK_MS = 1200;
const VOCI_PER_BATCH = 25;
const GOOGLE_LINGUE = { pl: "pl", cs: "cs", ro: "ro", vi: "vi", ko: "ko", pt: "pt", zh: "zh-CN", th: "th" };
const LINGUE = {
  pl: { nome: "polacco", nomeFile: "DIZIONARIO_PL" },
  cs: { nome: "ceco", nomeFile: "DIZIONARIO_CS" },
  ro: { nome: "rumeno", nomeFile: "DIZIONARIO_RO" },
  vi: { nome: "vietnamita", nomeFile: "DIZIONARIO_VI" },
  ko: { nome: "coreano", nomeFile: "DIZIONARIO_KO" },
  pt: { nome: "portoghese (Brasile)", nomeFile: "DIZIONARIO_PT" },
  zh: { nome: "cinese semplificato", nomeFile: "DIZIONARIO_ZH" },
  th: { nome: "thailandese", nomeFile: "DIZIONARIO_TH" },
};

/** Termini da NON tradurre: restano identici in tutte le lingue. */
const GLOSSARIO_PROTETTO = [
  // Luoghi e Parchi
  "Calabria", "Calabrese", "Calabresi", "Morano Calabro", "Castrovillari", "Civita",
  "Saracena", "Mormanno", "Tropea", "Pollino", "Sila", "Aspromonte", "Spilinga",
  "Reggio Calabria", "Cosenza", "Santa Maria del Cedro", "Cirò", "Cirò Marina",
  "Parco Nazionale del Pollino", "Parco della Sila", "Parco dell'Aspromonte",
  // Prodotti tipici
  "Cipolla Rossa di Tropea", "Caciocavallo Silano", "Liquirizia di Calabria",
  "Fichi di Cosenza", "Soppressata di Calabria", "'Nduja di Spilinga", "'Nduja",
  "Bergamotto di Reggio Calabria", "Cedro di Santa Maria del Cedro",
  // Nome del sito
  "Radici Calabria",
  // Sigle
  "DOP", "IGP", "PAT", "DOC", "DOCG", "De.Co.", "De.Co",
];

/** Carica un modulo TS del dizionario (import relativi risolti a mano). */
const moduli = new Map();
function carica(file) {
  const assoluto = path.resolve(file);
  if (moduli.has(assoluto)) return moduli.get(assoluto);

  const sorgente = fs.readFileSync(assoluto, "utf8");
  const js = ts.transpileModule(sorgente, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;

  const modulo = { exports: {} };
  moduli.set(assoluto, modulo.exports);
  const req = (spec) => {
    const relativo = path.resolve(path.dirname(assoluto), spec);
    return carica(relativo.endsWith(".ts") ? relativo : `${relativo}.ts`);
  };
  new Function("exports", "require", "module", "__filename", "__dirname", js)(
    modulo.exports,
    req,
    modulo,
    assoluto,
    path.dirname(assoluto),
  );
  return modulo.exports;
}


function leggiEnv() {
  const file = ".env.local";
  const valori = {};
  if (fs.existsSync(file)) {
    for (const riga of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const m = riga.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);
      if (m) valori[m[1]] = m[2].replace(/^["']|["']$/g, "").trim();
    }
  }
  return { ...valori, ...process.env };
}

const { DIZIONARIO } = carica(path.join(CARTELLA, "dictionary.ts"));
const chiavi = Object.keys(DIZIONARIO).filter((k) => /[A-Za-zÀ-ÿ]/.test(k));
console.log(`Voci da tradurre: ${chiavi.length}`);

/** Schede territorio e parchi: dizionario separato, unito al principale in
 * `components/i18n/LanguageProvider.tsx`. È facoltativo: se il file non esiste,
 * questa parte non fa nulla. */
const FILE_TERRITORI = path.join(CARTELLA, "dictionary-territori.ts");
const CHIAVE_CACHE_TERRITORI = "territori";
let chiaviTerritori = [];
if (fs.existsSync(FILE_TERRITORI)) {
  const modulo = carica(FILE_TERRITORI);
  chiaviTerritori = Object.keys(modulo.DIZIONARIO_TERRITORI ?? {}).filter((k) => /[A-Za-zÀ-ÿ]/.test(k));
  console.log(`Voci territori da tradurre: ${chiaviTerritori.length}`);
}

let cache = {};
try {
  if (fs.existsSync(CACHE)) cache = JSON.parse(fs.readFileSync(CACHE, "utf8"));
} catch {
  console.warn("Cache illeggibile: si riparte da zero.");
}

/** Salvataggio atomico: nessun file a metà se il processo si interrompe. */
function salvaCache() {
  const temporaneo = `${CACHE}.tmp`;
  fs.writeFileSync(temporaneo, JSON.stringify(cache));
  fs.renameSync(temporaneo, CACHE);
}

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

/* ── Fallback MyMemory (translated.net) ──────────────────────────────────── */
const MYMEMORY_URL = "https://api.mymemory.translated.net/get";
const MYMEMORY_LINGUE = { pl: "pl", cs: "cs", ro: "ro", vi: "vi", ko: "ko", pt: "pt", zh: "zh-CN", th: "th" };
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

/**
 * Termini protetti e variabili vengono sostituiti con segnaposto numerici prima
 * dell'invio a Google Translate e ripristinati subito dopo.
 */
function proteggi(testo) {
  const protetti = [];
  let out = testo;
  // Variabili {…}, tag HTML e termini del glossario, dal più lungo al più corto.
  const schemi = [/\{[^}]*\}/g, /<[^>]+>/g, ...GLOSSARIO_PROTETTO.sort((a, b) => b.length - a.length).map((n) => new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"))];
  for (const schema of schemi) {
    out = out.replace(schema, (m) => {
      protetti.push(m);
      return `__T${protetti.length - 1}__`;
    });
  }
  return { out, protetti };
}

function ripristina(testo, protetti) {
  return testo.replace(/__T(\d+)__/g, (_, i) => protetti[Number(i)] ?? "");
}

const TIMEOUT_GT_MS = 15000;
const SEP = "\n###SEP###\n";
/** L'endpoint diretto traduce la parola "SEP": qui serve un separatore simbolico. */
const SEP_DIRETTO = "\n|@|\n";
const DIVISORE_DIRETTO = /\s*\|\s*@\s*\|\s*/;

/** Chiamata a Google Translate con timeout: se scade, errore (e nuovo tentativo). */
function traduciTesto(testo, gt) {
  return Promise.race([
    translate(testo, { from: "it", to: gt }).then((r) => r.text),
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout 15s")), TIMEOUT_GT_MS)),
  ]);
}

/* ── Endpoint diretto di Google ────────────────────────────────────────────
 * La libreria google-translate-api-x viene bloccata ("Too Many Requests")
 * dopo molte chiamate, mentre l'endpoint pubblico con client=gtx risponde
 * ancora: stesso motore, quindi stessa resa e segnaposto rispettati.
 */
const GOOGLE_DIRETTO_URL = "https://translate.googleapis.com/translate_a/single";
const DIRETTO_MAX_BYTE = 4000;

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

/** Raggruppa le voci in blocchi che restano sotto il limite di byte richiesto. */
function blocchiPerByte(voci, max, separatore = SEP) {
  const blocchi = [];
  let corrente = [];
  let lunghezza = 0;
  for (const voce of voci) {
    const taglia = Buffer.byteLength(voce.out) + Buffer.byteLength(separatore);
    if (corrente.length && lunghezza + taglia > max) {
      blocchi.push(corrente);
      corrente = [];
      lunghezza = 0;
    }
    corrente.push(voce);
    lunghezza += taglia;
  }
  if (corrente.length) blocchi.push(corrente);
  return blocchi;
}

/**
 * Traduce un blocco diretto; se i pezzi non combaciano dimezza il blocco e
 * riprova, fino alla singola voce.
 */
async function traduciBloccoDiretto(voci, lingua, risultato) {
  if (voci.length === 1) {
    try {
      risultato[voci[0].chiave] = ripristina(await traduciDiretto(voci[0].out, lingua), voci[0].protetti);
      await pausa(PAUSA_FALLBACK_MS);
      return true;
    } catch (errore) {
      console.warn(`   diretto voce fallita: ${errore.message}`);
      return false;
    }
  }

  let pezzi;
  try {
    const testo = await traduciDiretto(voci.map((v) => v.out).join(SEP_DIRETTO), lingua);
    pezzi = testo.split(DIVISORE_DIRETTO);
  } catch (errore) {
    console.warn(`   diretto blocco fallito: ${errore.message}`);
    return false;
  }
  await pausa(PAUSA_API_MS);

  if (pezzi.length === voci.length) {
    voci.forEach((voce, i) => {
      risultato[voce.chiave] = ripristina(pezzi[i], voce.protetti);
    });
    return true;
  }

  console.warn(`   diretto: pezzi ${pezzi.length}/${voci.length}, divido il blocco`);
  const meta = Math.ceil(voci.length / 2);
  const primo = await traduciBloccoDiretto(voci.slice(0, meta), lingua, risultato);
  const secondo = await traduciBloccoDiretto(voci.slice(meta), lingua, risultato);
  return primo && secondo;
}

/** Batch sull'endpoint diretto: stesso separatore, un blocco per richiesta. */
async function traduciBatchDiretto(chiavi, protetti, lingua) {
  const voci = chiavi.map((chiave, i) => ({ chiave, ...protetti[i] }));
  const risultato = {};
  for (const blocco of blocchiPerByte(voci, DIRETTO_MAX_BYTE, SEP_DIRETTO)) {
    if (!(await traduciBloccoDiretto(blocco, lingua, risultato))) return null;
  }
  return risultato;
}

/**
 * Traduce un batch in una sola richiesta: le voci sono unite con un separatore
 * univoco. Se il numero di pezzi non combacia, si traduce voce per voce.
 */
/** La libreria resta bloccata per un po' dopo un 429: non si ritenta a ogni batch. */
let libreriaBloccata = false;
let batchDopoBlocco = 0;

async function traduciBatch(chiavi, lingua) {
  const gt = GOOGLE_LINGUE[lingua];
  const protetti = chiavi.map((k) => proteggi(k));
  const risultato = {};

  // Ogni 20 batch si riprova la libreria: nel frattempo la quota può essersi liberata.
  if (libreriaBloccata) {
    batchDopoBlocco += 1;
    if (batchDopoBlocco >= 20) {
      libreriaBloccata = false;
      batchDopoBlocco = 0;
    }
  }

  if (!libreriaBloccata) {
    for (let tentativo = 1; tentativo <= 3; tentativo += 1) {
      try {
        const unito = protetti.map((p) => p.out).join(SEP);
        const testo = await traduciTesto(unito, gt);
        const pezzi = testo.split(/\s*###SEP###\s*/);
        if (pezzi.length === chiavi.length) {
          chiavi.forEach((chiave, i) => {
            risultato[chiave] = ripristina(pezzi[i], protetti[i].protetti);
          });
          return risultato;
        }
        console.warn(`   conteggio non combacia (${pezzi.length}/${chiavi.length}): traduzione singola`);
        break;
      } catch (errore) {
        const msg = String(errore?.message ?? errore);
        console.warn(`   libreria google tentativo ${tentativo} fallito: ${msg}`);
        if (msg.includes("429") || msg.includes("Too Many Requests")) {
          libreriaBloccata = true;
          batchDopoBlocco = 0;
          break;
        }
        await pausa(3000);
      }
    }
  }

  // Fallback sull'endpoint diretto di Google, poi MyMemory, poi voce per voce.
  const diretto = await traduciBatchDiretto(chiavi, protetti, lingua);
  if (diretto) return diretto;

  const daMyMemory = await traduciBatchMyMemory(chiavi, protetti, lingua);
  if (daMyMemory) return daMyMemory;

  for (let i = 0; i < chiavi.length; i += 1) {
    const tradotto = await traduciSingola(protetti[i], lingua);
    if (tradotto === null) return null;
    risultato[chiavi[i]] = tradotto;
  }
  return risultato;
}

/**
 * Fallback MyMemory a blocchi: più voci per richiesta, unite dallo stesso
 * separatore usato per Google. MyMemory conserva sia `###SEP###` sia i
 * segnaposto `__Tn__`. Se il numero di pezzi non combacia, si torna alla
 * traduzione voce per voce (`null`).
 */
async function traduciBatchMyMemory(chiavi, protetti, lingua) {
  const blocchi = [];
  let corrente = [];
  let lunghezza = 0;
  for (let i = 0; i < chiavi.length; i += 1) {
    const voce = { chiave: chiavi[i], out: protetti[i].out, protetti: protetti[i].protetti };
    const taglia = Buffer.byteLength(voce.out) + Buffer.byteLength(SEP);
    if (corrente.length && lunghezza + taglia > MYMEMORY_MAX_BYTE) {
      blocchi.push(corrente);
      corrente = [];
      lunghezza = 0;
    }
    corrente.push(voce);
    lunghezza += taglia;
  }
  if (corrente.length) blocchi.push(corrente);

  const risultato = {};
  for (const blocco of blocchi) {
    let tradotto;
    try {
      tradotto = await mymemoryChiamata(blocco.map((v) => v.out).join(SEP), lingua);
    } catch (errore) {
      console.warn(`   mymemory blocco fallito: ${errore.message}`);
      return null;
    }
    const pezzi = tradotto.split(/\s*###SEP###\s*/);
    if (pezzi.length !== blocco.length) {
      console.warn(`   mymemory: pezzi ${pezzi.length}/${blocco.length}, voci singole`);
      return null;
    }
    blocco.forEach((voce, i) => {
      risultato[voce.chiave] = ripristina(pezzi[i], voce.protetti);
    });
    await pausa(PAUSA_FALLBACK_MS);
  }
  return risultato;
}

/** Una voce alla volta: Google e, se la quota è esaurita, MyMemory. */
async function traduciSingola({ out, protetti }, lingua) {
  let googleBloccato = false;
  for (let tentativo = 1; tentativo <= 3; tentativo += 1) {
    if (!googleBloccato) {
      try {
        return ripristina(await traduciTesto(out, GOOGLE_LINGUE[lingua]), protetti);
      } catch (errore) {
        const msg = String(errore?.message ?? errore);
        if (msg.includes("429") || msg.includes("Too Many Requests")) {
          googleBloccato = true;
          console.warn("   libreria google: troppe richieste, passo agli endpoint diretti");
        } else {
          console.warn(`   google tentativo ${tentativo} fallito: ${msg}`);
          await pausa(3000);
          continue;
        }
      }
    }
    try {
      return ripristina(await traduciDiretto(out, lingua), protetti);
    } catch (errore) {
      console.warn(`   diretto tentativo ${tentativo} fallito: ${errore.message}`);
    }
    try {
      return await traduciMyMemory(out, lingua);
    } catch (errore) {
      console.warn(`   mymemory tentativo ${tentativo} fallito: ${errore.message}`);
      await pausa(3000);
    }
  }
  return null;
}

/** Verifica che i nomi protetti presenti nell'originale siano ancora nella traduzione. */
function nomiProtettiIntatti(originale, tradotto) {
  // Confronto per parola intera: "DOC" non deve scattare dentro "DOCUMENTAZIONE".
  return GLOSSARIO_PROTETTO.every((nome) => {
    const intero = new RegExp(`(?<![A-Za-zÀ-ÿ])${nome.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-zÀ-ÿ])`);
    return !intero.test(originale) || tradotto.includes(nome);
  });
}

/**
 * Google Translate usa a volte le vecchie forme con cedilla (ş, ţ) invece dei
 * caratteri rumeni corretti (ș, ț). Sono equivalenti: si normalizzano in uscita.
 */
const CORREZIONI_RUMENE = [
  [/\bconditii\b/g, "condiții"], [/\bConditii\b/g, "Condiții"], [/\bConditiilor\b/g, "Condițiilor"],
  [/\bConditiile\b/g, "Condițiile"], [/\bvanzare\b/g, "vânzare"], [/\bVanzare\b/g, "Vânzare"],
  [/\bvanzarile\b/g, "vânzările"], [/\bvanzator/g, "vânzător"], [/\bVanzator/g, "Vânzător"],
  [/\bvanzatorul/g, "vânzătorul"], [/\bVanzatorul/g, "Vânzătorul"], [/\bVanzatorului\b/g, "Vânzătorului"],
  [/\bvanzatorului\b/g, "vânzătorului"], [/\bVanzatorii\b/g, "Vânzătorii"], [/\bvanzatorii\b/g, "vânzătorii"],
  [/\bfara\b/g, "fără"], [/\bFara\b/g, "Fără"], [/\binformatii\b/g, "informații"], [/\bInformatii\b/g, "Informații"],
  [/\bpretul\b/g, "prețul"], [/\bPretul\b/g, "Prețul"], [/\bpreturi\b/g, "prețuri"], [/\bPreturi\b/g, "Prețuri"],
  [/\bpret\b/g, "preț"], [/\bPret\b/g, "Preț"], [/\bsi\b/g, "și"], [/\bSi\b/g, "Și"],
  [/\bRoots Calabria\b/g, "Radici Calabria"],
  [/\b[Rr]ădăcini Calabria\b/g, "Radici Calabria"],
  [/\b[Rr]ădăcinilor Calabria\b/g, "Radici Calabria"],
  [/\bOASITA\b/g, "OASPETE"], [/fără socoteala/g, "fără cont"], [/\bRegulamente\b/g, "Regulament"],
  [/\bMulțumiri\b/g, "Recunoașteri"], [/\bbijuterii\b/g, "Bijuterii"],
];

function normalizzaRumeno(testo) {
  let out = testo.replace(/ş/g, "ș").replace(/Ş/g, "Ș").replace(/ţ/g, "ț").replace(/Ţ/g, "Ț");
  for (const [da, a] of CORREZIONI_RUMENE) out = out.replace(da, a);
  return out;
}

/** Una lingua è completa quando ogni voce ha una traduzione in cache. */
function linguaCompleta(codice) {
  return chiavi.every((k) => cache[codice]?.[k]);
}

/**
 * Scrive `dictionary-<codice>.ts`. Se la lingua non è completa, crea solo un
 * segnaposto vuoto (senza sovrascrivere un file già presente).
 */
function scriviDizionario(codice) {
  const { nomeFile } = LINGUE[codice];
  const file = path.join(CARTELLA, `dictionary-${codice}.ts`);

  if (!linguaCompleta(codice)) {
    if (!fs.existsSync(file)) {
      fs.writeFileSync(file, `export const ${nomeFile}: Record<string, string> = {};\n`);
      console.log(`Segnaposto creato: dictionary-${codice}.ts`);
    }
    return;
  }

  const righe = chiavi.map((chiave) => {
    const valore = codice === "ro" ? normalizzaRumeno(cache[codice][chiave]) : cache[codice][chiave];
    return `  ${JSON.stringify(chiave)}: ${JSON.stringify(valore)},`;
  });
  const contenuto = `/**\n * Traduzioni del sito (${LINGUE[codice].nome}).\n *\n * FILE GENERATO: non modificare a mano. Per rigenerarlo:\n *   node scripts/genera-dizionari-7-lingue.mjs ${codice}\n */\nexport const ${nomeFile}: Record<string, string> = {\n${righe.join("\n")}\n};\n`;
  fs.writeFileSync(file, contenuto);
  console.log(`Scritto dictionary-${codice}.ts (${righe.length} voci)`);
}

async function generaPer(codice) {
  const { nome } = LINGUE[codice];
  cache[codice] = cache[codice] ?? {};
  const daFare = chiavi.filter((k) => !cache[codice][k]);
  console.log(`\n── ${codice.toUpperCase()} (${nome}): ${daFare.length} voci mancanti`);

  const batch = [];
  for (let i = 0; i < daFare.length; i += VOCI_PER_BATCH) {
    batch.push(daFare.slice(i, i + VOCI_PER_BATCH));
  }

  let fatti = 0;
  for (const gruppo of batch) {
    const tradotti = await traduciBatch(gruppo, codice);
    if (tradotti) {
      for (const chiave of gruppo) {
        const valore = tradotti[chiave];
        // Se il modello ha alterato un nome protetto, la voce resta in italiano
        // e verrà rifatta alla ripartenza.
        if (valore && nomiProtettiIntatti(chiave, valore)) cache[codice][chiave] = valore;
        else console.warn(`   scartata (nome protetto alterato): ${JSON.stringify(chiave).slice(0, 100)}`);
      }
      fatti += gruppo.length;
      // Ogni batch completato viene salvato subito, prima della chiamata successiva.
      salvaCache();
      console.log(`   ${fatti}/${daFare.length}`);
    }
    await pausa(PAUSA_API_MS);
  }

  // Appena la lingua è completa, il suo file viene scritto subito.
  scriviDizionario(codice);
}

/** Stesso criterio del dizionario principale, sulle chiavi dei territori. */
function territoriCompleti(codice) {
  return chiaviTerritori.every((k) => cache[CHIAVE_CACHE_TERRITORI]?.[codice]?.[k]);
}

function scriviDizionarioTerritori(codice) {
  const nomeFile = `DIZIONARIO_TERRITORI_${codice.toUpperCase()}`;
  const file = path.join(CARTELLA, `dictionary-territori-${codice}.ts`);
  if (!territoriCompleti(codice)) {
    console.log(`Territori ${codice}: incompleti, nessun file scritto`);
    return;
  }
  const righe = chiaviTerritori.map((chiave) => {
    const valore =
      codice === "ro"
        ? normalizzaRumeno(cache[CHIAVE_CACHE_TERRITORI][codice][chiave])
        : cache[CHIAVE_CACHE_TERRITORI][codice][chiave];
    return `  ${JSON.stringify(chiave)}: ${JSON.stringify(valore)},`;
  });
  const contenuto = `/**
 * Schede territorio e parchi (${LINGUE[codice].nome}).
 *
 * FILE GENERATO: non modificare a mano. Per rigenerarlo:
 *   node scripts/genera-dizionari-7-lingue.mjs ${codice}
 */
export const ${nomeFile}: Record<string, string> = {
${righe.join("\n")}
};
`;
  fs.writeFileSync(file, contenuto);
  console.log(`Scritto dictionary-territori-${codice}.ts (${righe.length} voci)`);
}

async function generaTerritoriPer(codice) {
  if (chiaviTerritori.length === 0) return;
  cache[CHIAVE_CACHE_TERRITORI] = cache[CHIAVE_CACHE_TERRITORI] ?? {};
  cache[CHIAVE_CACHE_TERRITORI][codice] = cache[CHIAVE_CACHE_TERRITORI][codice] ?? {};
  const memoria = cache[CHIAVE_CACHE_TERRITORI][codice];
  const daFare = chiaviTerritori.filter((k) => !memoria[k]);
  console.log(`
── TERRITORI ${codice.toUpperCase()}: ${daFare.length} voci mancanti`);

  const batch = [];
  for (let i = 0; i < daFare.length; i += VOCI_PER_BATCH) {
    batch.push(daFare.slice(i, i + VOCI_PER_BATCH));
  }

  let fatti = 0;
  for (const gruppo of batch) {
    const tradotti = await traduciBatch(gruppo, codice);
    if (tradotti) {
      for (const chiave of gruppo) {
        const valore = tradotti[chiave];
        if (valore && nomiProtettiIntatti(chiave, valore)) memoria[chiave] = valore;
        else console.warn(`   scartata (nome protetto alterato): ${JSON.stringify(chiave).slice(0, 100)}`);
      }
      fatti += gruppo.length;
      salvaCache();
      console.log(`   ${fatti}/${daFare.length}`);
    }
    await pausa(PAUSA_API_MS);
  }

  scriviDizionarioTerritori(codice);
}

const richieste = process.argv.slice(2).filter((l) => LINGUE[l]);
const lingueDaFare = richieste.length ? richieste : Object.keys(LINGUE);

// Segnaposto vuoti per le lingue non ancora pronte: il build compila subito.
for (const codice of lingueDaFare) scriviDizionario(codice);

for (const codice of lingueDaFare) {
  await generaPer(codice);
  await generaTerritoriPer(codice);
}
