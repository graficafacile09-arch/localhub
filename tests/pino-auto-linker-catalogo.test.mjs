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

// ─── Ingredienti culinari → prodotti reali (con i Presìdi Slow Food) ───────────

const presidio = (nome, slug) => ({ ...prodotto(nome, slug), negozio_slug: "slow-food-shop" });

const catalogoPresidi = [
  presidio("Aglio rosa di Nicastro", "aglio-rosa-di-nicastro"),
  presidio("Olio extravergine Oliva geracese", "oliva-geracese"),
  presidio("Fagiolo poverello bianco", "fagiolo-poverello"),
  presidio("Caciocavallo di Ciminà", "caciocavallo-di-cimina"),
  presidio("Melanzana violetta di Longobardi", "melanzana-violetta-di-longobardi"),
  presidio("Arancia bionda tardiva di Trebisacce", "arancia-bionda-tardiva-di-trebisacce"),
  presidio("Cipolla bianca di Castrovillari", "cipolla-bianca-di-castrovillari"),
  presidio("Pomodorino siccagno di Zagarise", "pomodorino-seccagno-di-zagarise"),
  prodotto("Cipolla di Tropea", "cipolla-di-tropea"),
  prodotto("Fagioli Bianchi di Rotonda DOP", "fagioli-bianchi-rotonda-dop"),
  prodotto("Caciocavallo Silano DOP", "caciocavallo-silano-dop"),
  prodotto("Olio EVO Alto Crotonese DOP", "dop-olio-alto-crotonese"),
];

test("una ricetta con ingredienti base collega i Presìdi reali e le relative card", () => {
  const { testoArricchito, prodottiCollegati } = applicaLinkCatalogoInRisposta(
    "Ingredienti: aglio, olio extravergine, fagioli e caciocavallo.",
    catalogoPresidi
  );
  assert.ok(testoArricchito.includes("[aglio](/prodotto/aglio-rosa-di-nicastro)"));
  assert.ok(
    testoArricchito.includes("[olio extravergine](/prodotto/oliva-geracese)")
  );
  assert.ok(testoArricchito.includes("[fagioli](/prodotto/fagiolo-poverello)"));
  assert.ok(testoArricchito.includes("[caciocavallo](/prodotto/caciocavallo-di-cimina)"));
  // Card cliccabili sotto il messaggio: una per ingrediente collegato.
  assert.deepEqual(prodottiCollegati.map((p) => p.slug), [
    "aglio-rosa-di-nicastro",
    "fagiolo-poverello",
    "caciocavallo-di-cimina",
    "oliva-geracese",
  ]);
});

test("il Presidio Slow Food vince sui prodotti generici della stessa radice", () => {
  const { prodottiCollegati } = applicaLinkCatalogoInRisposta(
    "Servi con cipolla, melanzane e pomodorini.",
    catalogoPresidi
  );
  assert.deepEqual(prodottiCollegati.map((p) => p.slug).sort(), [
    "cipolla-bianca-di-castrovillari",
    "melanzana-violetta-di-longobardi",
    "pomodorino-seccagno-di-zagarise",
  ]);
});

test("le forme plurali delle ricette trovano il prodotto singolare", () => {
  const { testoArricchito, prodottiCollegati } = applicaLinkCatalogoInRisposta(
    "Aggiungi le arance a fine cottura.",
    catalogoPresidi
  );
  assert.ok(testoArricchito.includes("[arance](/prodotto/arancia-bionda-tardiva-di-trebisacce)"));
  assert.deepEqual(prodottiCollegati.map((p) => p.slug), ["arancia-bionda-tardiva-di-trebisacce"]);
});

test("non collega il prodotto aperto in pagina né i titoli", () => {
  const testo = "# Aglio rosa di Nicastro\nIngredienti: aglio e olio extravergine.";
  const { testoArricchito, prodottiCollegati } = applicaLinkCatalogoInRisposta(
    testo,
    catalogoPresidi,
    { slugEscluso: "aglio-rosa-di-nicastro" }
  );
  assert.ok(testoArricchito.startsWith("# Aglio rosa di Nicastro\n"));
  assert.ok(!testoArricchito.includes("[aglio](/prodotto/aglio-rosa-di-nicastro)"));
  assert.ok(testoArricchito.includes("[olio extravergine](/prodotto/oliva-geracese)"));
  assert.deepEqual(prodottiCollegati.map((p) => p.slug), ["oliva-geracese"]);
});
