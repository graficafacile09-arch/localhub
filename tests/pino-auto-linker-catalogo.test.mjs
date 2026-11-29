import assert from "node:assert/strict";
import test from "node:test";
import { applicaLinkCatalogoInRisposta } from "../lib/assistente/auto-linker-testo.ts";

const prodotto = (nome, slug) => ({
  id: slug,
  nome,
  slug,
  prezzo: 5,
  immagine: null,
  descrizione: null,
  negozio_id: "n1",
  varianti: null,
  quantita: 10,
});

const catalogo = [
  prodotto("Cipolla bianca di Castrovillari", "cipolla-bianca-di-castrovillari-deco"),
  prodotto("Pecorino del Pollino", "pecorino-del-pollino"),
  prodotto("Pecorino", "pecorino-generico"),
  prodotto("'Nduja", "nduja"),
];

test("collega la prima occorrenza di ogni prodotto presente nel catalogo", () => {
  const { testoArricchito, prodottiCollegati } = applicaLinkCatalogoInRisposta(
    "Usa la Cipolla bianca di Castrovillari e il Pecorino del Pollino. Poi di nuovo Cipolla bianca di Castrovillari.",
    catalogo
  );
  assert.ok(testoArricchito.includes("[Cipolla bianca di Castrovillari](/prodotto/cipolla-bianca-di-castrovillari-deco)"));
  assert.ok(testoArricchito.includes("[Pecorino del Pollino](/prodotto/pecorino-del-pollino)"));
  assert.equal(testoArricchito.split("](/prodotto/cipolla-bianca-di-castrovillari-deco)").length - 1, 1);
  assert.deepEqual(prodottiCollegati.map((p) => p.slug).sort(), [
    "cipolla-bianca-di-castrovillari-deco",
    "pecorino-del-pollino",
  ]);
});

test("non tocca link markdown già presenti né titoli", () => {
  const testo = "# Pecorino del Pollino\n[Pecorino del Pollino](/prodotto/altro) e 'Nduja";
  const { testoArricchito, prodottiCollegati } = applicaLinkCatalogoInRisposta(testo, catalogo);
  assert.ok(testoArricchito.startsWith("# Pecorino del Pollino\n"));
  assert.ok(testoArricchito.includes("[Pecorino del Pollino](/prodotto/altro)"));
  assert.ok(testoArricchito.includes("['Nduja](/prodotto/nduja)") || testoArricchito.includes("[&#39;Nduja"));
  assert.deepEqual(prodottiCollegati.map((p) => p.slug), ["nduja"]);
});

test("il nome più lungo vince e non viene spezzato dal nome corto", () => {
  const { testoArricchito, prodottiCollegati } = applicaLinkCatalogoInRisposta(
    "Scegli il Pecorino del Pollino per la tavola.",
    catalogo
  );
  assert.ok(testoArricchito.includes("[Pecorino del Pollino](/prodotto/pecorino-del-pollino)"));
  assert.ok(!testoArricchito.includes("[Pecorino](/prodotto/pecorino-generico)"));
  assert.deepEqual(prodottiCollegati.map((p) => p.slug), ["pecorino-del-pollino"]);
});

test("senza catalogo o testo vuoto restituisce il testo invariato", () => {
  assert.deepEqual(applicaLinkCatalogoInRisposta("Ciao", []), {
    testoArricchito: "Ciao",
    prodottiCollegati: [],
  });
  assert.equal(applicaLinkCatalogoInRisposta("", catalogo).testoArricchito, "");
});
