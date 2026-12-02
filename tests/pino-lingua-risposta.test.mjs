import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  etichettaNegoziTrovatiPino,
  etichettaProdottiTrovatiPino,
} from "../lib/assistente/etichette-risultati.ts";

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
