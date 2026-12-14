import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

process.env.GROQ_API_KEY ||= "chiave-di-test";

import {
  etichettaNegoziTrovatiPino,
  etichettaProdottiTrovatiPino,
} from "../lib/assistente/etichette-risultati.ts";

const { traduciDomandaUtenteInItaliano } = await import(
  "../lib/assistente/traduzione-risposta.ts"
);

const sorgente = (percorso) =>
  readFileSync(join(process.cwd(), percorso), "utf8").replace(/\r\n/g, "\n");

// ─── La lingua non resta congelata nel client ────────────────────────────────
// `sendMessage` è un useCallback con deps vuote: leggere `lingua` direttamente
// nella closure la fissa al primo render ("it"), e la risposta resta italiana
// anche dopo il passaggio a fr/de/es. La lingua va letta da una ref aggiornata.

for (const file of [
  "components/assistant/AssistantPanel.tsx",
  "components/assistant/AssistantChat.tsx",
]) {
  test(`${file}: sendMessage legge la lingua attiva, non quella del primo render`, () => {
    const src = sorgente(file);
    assert.match(src, /const linguaRef = useRef\(lingua\);/);
    assert.match(src, /linguaRef\.current = lingua;/);
    assert.ok(src.includes("lingua: linguaRef.current"));
  });
}

test("l'AssistantChat non riduce fr/de/es a italiano", () => {
  const src = sorgente("components/assistant/AssistantChat.tsx");
  assert.equal(src.includes('lingua === "en" ? "en" : "it"'), false);
});

test("la chat allega la lingua della risposta al messaggio (etichette)", () => {
  const src = sorgente("components/assistant/AssistantChat.tsx");
  assert.ok(src.includes("lingua: data.lingua"));
});

// ─── La route restituisce la lingua richiesta (non quella del motore) ────────

test("la route JSON e streaming restituiscono la lingua chiesta dall'utente", () => {
  const route = sorgente("app/api/assistente/route.ts");
  assert.ok(route.includes("lingua: linguaRichiesta ?? rilevaLinguaConversazionePino(messaggi)"));
  assert.ok(route.includes("lingua: linguaRichiesta ?? codiceLingua"));
});

// ─── Etichette dei risultati nelle cinque lingue ────────────────────────────

// ─── Domanda libera in en/fr/de/es → italiano prima del routing ─────────────
// Il motore ragiona in italiano: senza questa normalizzazione «Je veux visiter
// Castrovillari» finiva nella ricetta e «Suggest a traditional recipe with
// pecorino» nell'elenco prodotti. Le chip blu restano deterministiche.

/** Sostituisce fetch con un finto Groq che risponde con i testi indicati. */
function groqFinto(risposte) {
  const chiamate = [];
  const originale = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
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

test("la domanda in italiano non viene toccata né tradotta", async () => {
  const finto = groqFinto(["MAI USATA"]);
  try {
    assert.equal(
      await traduciDomandaUtenteInItaliano("Vorrei visitare Castrovillari", "it"),
      "Vorrei visitare Castrovillari",
    );
    assert.equal(finto.chiamate.length, 0);
  } finally {
    finto.ripristina();
  }
});

test("una chip blu tradotta torna la chip italiana, senza chiamare Groq", async () => {
  const finto = groqFinto(["MAI USATA"]);
  try {
    assert.equal(
      await traduciDomandaUtenteInItaliano(
        "Quelle est une recette typique de Calabre ?",
        "fr",
      ),
      "Qual è una ricetta tipica calabrese?",
    );
    assert.equal(
      await traduciDomandaUtenteInItaliano(
        "What's in season in Calabria this month?",
        "en",
      ),
      "Cosa c'è di stagione in Calabria questo mese?",
    );
    assert.equal(
      await traduciDomandaUtenteInItaliano("Qual è una ricetta tipica calabrese?", "de"),
      "Qual è una ricetta tipica calabrese?",
    );
    assert.equal(finto.chiamate.length, 0);
  } finally {
    finto.ripristina();
  }
});

const DOMANDE_LIBERE = [
  ["fr", "Je veux visiter Castrovillari", "Voglio visitare Castrovillari", "French"],
  ["fr", "Quelle recette avec la cipolla di Tropea ?", "Quale ricetta con la cipolla di Tropea?", "French"],
  ["en", "What can I see in Sila?", "Cosa posso vedere in Sila?", "English"],
  ["en", "Suggest a traditional recipe with pecorino", "Suggerisci una ricetta tradizionale con pecorino", "English"],
  ["de", "Was gibt es in Tropea zu sehen?", "Cosa c'è da vedere a Tropea?", "German"],
  ["es", "¿Qué productos típicos hay del Pollino?", "Quali prodotti tipici ci sono del Pollino?", "Spanish"],
];

for (const [lingua, domanda, italiana, nomeLingua] of DOMANDE_LIBERE) {
  test(`domanda libera ${lingua} tradotta in italiano: ${domanda}`, async () => {
    const finto = groqFinto([italiana]);
    try {
      const risultato = await traduciDomandaUtenteInItaliano(domanda, lingua);
      assert.equal(risultato, italiana);
      assert.equal(finto.chiamate.length, 1);
      assert.equal(finto.chiamate[0].model, "openai/gpt-oss-120b");
      assert.match(finto.chiamate[0].messages[0].content, new RegExp(`from ${nomeLingua} into natural Italian`));
      // La domanda dell'utente è il prompt utente, non il testo di sistema.
      assert.equal(finto.chiamate[0].messages.at(-1).content, domanda);
    } finally {
      finto.ripristina();
    }
  });
}

test("la traduzione della domanda resta in cache (una sola chiamata Groq)", async () => {
  const finto = groqFinto(["Come arrivo a Tropea?"]);
  try {
    const domanda = "How do I get to Tropea?";
    assert.equal(await traduciDomandaUtenteInItaliano(domanda, "en"), "Come arrivo a Tropea?");
    assert.equal(await traduciDomandaUtenteInItaliano(domanda, "en"), "Come arrivo a Tropea?");
    assert.equal(finto.chiamate.length, 1);
  } finally {
    finto.ripristina();
  }
});

test("se il modello restituisce la domanda identica, si usa l'originale", async () => {
  const domanda = "Wo kann ich in Cosenza essen?";
  const finto = groqFinto([domanda]);
  try {
    assert.equal(await traduciDomandaUtenteInItaliano(domanda, "de"), domanda);
  } finally {
    finto.ripristina();
  }
});

test("un errore Groq non blocca la domanda: torna il testo originale", async () => {
  const originale = globalThis.fetch;
  globalThis.fetch = async () => new Response("errore", { status: 500 });
  try {
    const domanda = "Dove posso comprare l'olio del Pollino?";
    assert.equal(await traduciDomandaUtenteInItaliano(domanda, "es"), domanda);
  } finally {
    globalThis.fetch = originale;
  }
});

// ─── La chat usa la domanda italiana, la route traduce la risposta ──────────

test("la domanda tradotta non viene scartata dal filtro di dominio", async () => {
  const { chatConAssistente } = await import("../lib/assistente/index.ts");
  // Riscaldo la cache della traduzione, così la chat non ha bisogno di rete.
  const chiave = process.env.GROQ_API_KEY;
  const finto = groqFinto(["Voglio visitare Castrovillari"]);
  try {
    process.env.GROQ_API_KEY = "chiave-di-test";
    await traduciDomandaUtenteInItaliano("Je veux visiter Castrovillari", "fr");
  } finally {
    finto.ripristina();
  }
  delete process.env.GROQ_API_KEY;
  try {
    const r = await chatConAssistente(
      [{ role: "user", content: "Je veux visiter Castrovillari" }],
      { linguaRichiesta: "fr" },
    );
    assert.match(r.risposta, /Castrovillari/);
    assert.doesNotMatch(
      r.risposta,
      /Dites-moi ce que vous cherchez|Dimmi (?:pure )?cosa cerchi|Let me know what you need/i,
    );
  } finally {
    process.env.GROQ_API_KEY = chiave;
  }
});

test("chatConAssistente normalizza la domanda all'ingresso", () => {
  const src = sorgente("lib/assistente/index.ts");
  assert.ok(src.includes("await traduciDomandaUtenteInItaliano(ultimoUtente.content, linguaDomanda)"));
  assert.ok(src.includes("linguaRichiesta?: \"it\" | \"en\" | \"fr\" | \"de\" | \"es\" | \"pl\" | \"cs\" | \"ro\" | \"vi\" | \"ko\" | \"pt\" | \"zh\" | \"th\" | null"));
});

test("la route passa la lingua richiesta alla chat e traduce l'esito", () => {
  const route = sorgente("app/api/assistente/route.ts");
  assert.ok(route.includes("rispostaPino(messaggi, currentPath, lingua, linguaRichiesta)"));
  assert.ok(route.includes("rispostaPino(messaggiPerPino, currentPath, lingua, linguaRichiesta)"));
  assert.ok(route.includes("linguaRichiesta,"));
  assert.ok(route.includes("traduciEsito(esito.risultato, linguaRichiesta)"));
});

test("etichette prodotti e negozi nelle cinque lingue", () => {
  assert.equal(etichettaProdottiTrovatiPino(1, "it"), "1 prodotto trovato");
  assert.equal(etichettaProdottiTrovatiPino(3, "it"), "3 prodotti trovati");
  assert.equal(etichettaProdottiTrovatiPino(1, "en"), "1 product found");
  assert.equal(etichettaProdottiTrovatiPino(3, "en"), "3 products found");
  assert.equal(etichettaProdottiTrovatiPino(1, "fr"), "1 produit trouvé");
  assert.equal(etichettaProdottiTrovatiPino(3, "fr"), "3 produits trouvés");
  assert.equal(etichettaProdottiTrovatiPino(1, "de"), "1 Produkt gefunden");
  assert.equal(etichettaProdottiTrovatiPino(3, "de"), "3 Produkte gefunden");
  assert.equal(etichettaProdottiTrovatiPino(1, "es"), "1 producto encontrado");
  assert.equal(etichettaProdottiTrovatiPino(3, "es"), "3 productos encontrados");

  assert.equal(etichettaNegoziTrovatiPino(1, "it"), "1 negozio trovato");
  assert.equal(etichettaNegoziTrovatiPino(2, "en"), "2 stores found");
  assert.equal(etichettaNegoziTrovatiPino(1, "fr"), "1 boutique trouvée");
  assert.equal(etichettaNegoziTrovatiPino(2, "de"), "2 Geschäfte gefunden");
  assert.equal(etichettaNegoziTrovatiPino(2, "es"), "2 tiendas encontradas");
});
