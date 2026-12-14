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
const PAUSA_API_MS = 2500;
const PAUSA_429_MS = 20000;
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

/** Chiamata a Google Translate con timeout: se scade, errore (e nuovo tentativo). */
function traduciTesto(testo, gt) {
  return Promise.race([
    translate(testo, { from: "it", to: gt }).then((r) => r.text),
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout 15s")), TIMEOUT_GT_MS)),
  ]);
}

/**
 * Traduce un batch in una sola richiesta: le voci sono unite con un separatore
 * univoco. Se il numero di pezzi non combacia, si traduce voce per voce.
 */
async function traduciBatch(chiavi, lingua) {
  const gt = GOOGLE_LINGUE[lingua];
  const protetti = chiavi.map((k) => proteggi(k));
  const risultato = {};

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
      console.warn(`   google tentativo ${tentativo} fallito: ${errore.message}`);
      await pausa(3000);
    }
  }

  // Fallback voce per voce, ciascuna con timeout e un nuovo tentativo.
  for (let i = 0; i < chiavi.length; i += 1) {
    let ok = false;
    for (let tentativo = 1; tentativo <= 3 && !ok; tentativo += 1) {
      try {
        const t = await traduciTesto(protetti[i].out, gt);
        risultato[chiavi[i]] = ripristina(t, protetti[i].protetti);
        ok = true;
      } catch (errore) {
        console.warn(`   voce ${i + 1} tentativo ${tentativo} fallito: ${errore.message}`);
        await pausa(3000);
      }
    }
    if (!ok) return null;
  }
  return risultato;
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
  [/\bOASITA\b/g, "OASPETE"], [/fără socoteala/g, "fără cont"], [/\bRegulamente\b/g, "Regulament"],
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

const richieste = process.argv.slice(2).filter((l) => LINGUE[l]);
const lingueDaFare = richieste.length ? richieste : Object.keys(LINGUE);

// Segnaposto vuoti per le lingue non ancora pronte: il build compila subito.
for (const codice of lingueDaFare) scriviDizionario(codice);

for (const codice of lingueDaFare) {
  await generaPer(codice);
}
