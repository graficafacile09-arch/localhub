import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

process.env.GROQ_API_KEY ||= "chiave-di-test";

const { traduciRispostaPino } = await import("../lib/assistente/traduzione-risposta.ts");

const sorgente = (percorso) =>
  readFileSync(join(process.cwd(), percorso), "utf8").replace(/\r\n/g, "\n");

const RICETTA_IT =
  "**La ricetta: Fileja con 'nduja**\n" +
  "- *Ingredienti (4 pers.):* 400 g di fileja, 150 g di 'nduja di Spilinga, 1 cipolla rossa di Tropea.\n" +
  "- *Preparazione:* 1) Affetta la cipolla e falla appassire nell'olio. 2) Aggiungi la 'nduja e cuoci 20 minuti.\n" +
  "- *Da sommelier:* un Cirò Rosso Classico sostiene la grassezza della 'nduja.";

const RICETTA_FR =
  "**La recette : Fileja à la 'nduja**\n" +
  "- *Ingrédients (4 pers.) :* 400 g de fileja, 150 g de 'nduja di Spilinga, 1 oignon rouge de Tropea.\n" +
  "- *Préparation :* 1) Tranchez l'oignon et faites-le suer dans l'huile. 2) Ajoutez la 'nduja et laissez cuire 20 minutes.\n" +
  "- *Du sommelier :* un Cirò Rosso Classico soutient la richesse de la 'nduja.";

/** Sostituisce fetch con un finto Groq che risponde con i testi indicati. */
function groqFinto(risposte) {
  const chiamate = [];
  const originale = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    chiamate.push(JSON.parse(init.body));
    const contenuto = risposte[Math.min(chiamate.length - 1, risposte.length - 1)];
    return new Response(JSON.stringify({ choices: [{ message: { content: contenuto } }] }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };
  return {
    chiamate,
    ripristina: () => {
      globalThis.fetch = originale;
    },
  };
}

// ─── Il modello piccolo ricopiava la ricetta italiana ────────────────────────
// Con `openai/gpt-oss-20b` la traduzione fr/de/es di una ricetta lunga tornava
// identica all'italiano: la ricetta arrivava al browser non tradotta. Il
// modello di traduzione è ora il 120b, che traduce anche i testi strutturati.

test("la traduzione usa il modello che traduce le ricette (gpt-oss-120b)", () => {
  const src = sorgente("lib/assistente/traduzione-risposta.ts");
  assert.match(src, /const MODELLO_TRADUZIONE = "openai\/gpt-oss-120b";/);
  assert.equal(src.includes("openai/gpt-oss-20b"), false);
});

test("una ricetta in francese torna tradotta, non copiata dall'italiano", async () => {
  const finto = groqFinto([RICETTA_FR]);
  try {
    const tradotta = await traduciRispostaPino(RICETTA_IT, "fr");
    assert.equal(tradotta, RICETTA_FR);
    assert.equal(finto.chiamate.length, 1);
    assert.equal(finto.chiamate[0].model, "openai/gpt-oss-120b");
  } finally {
    finto.ripristina();
  }
});

test("se il modello ricopia l'italiano, si ritenta e vince la traduzione", async () => {
  const testo = `${RICETTA_IT}\n/ripiego`;
  const finto = groqFinto([testo, RICETTA_FR]);
  try {
    const tradotta = await traduciRispostaPino(testo, "fr");
    assert.equal(tradotta, RICETTA_FR);
    assert.equal(finto.chiamate.length, 2);
    assert.match(finto.chiamate[1].messages[0].content, /rewrite it entirely in French/);
  } finally {
    finto.ripristina();
  }
});

test("una ricetta già tradotta resta in cache (una sola chiamata Groq)", async () => {
  const testo = `${RICETTA_IT}\n/cache`;
  const finto = groqFinto([RICETTA_FR]);
  try {
    await traduciRispostaPino(testo, "fr");
    const seconda = await traduciRispostaPino(testo, "fr");
    assert.equal(seconda, RICETTA_FR);
    assert.equal(finto.chiamate.length, 1);
  } finally {
    finto.ripristina();
  }
});
