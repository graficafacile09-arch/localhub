import { test } from "node:test";
import assert from "node:assert/strict";
import {
  RICETTARIO_CALABRESE,
  REGOLA_FORMAGGI_PINO,
  cercaRicettaTradizionaleCalabrese,
  componiRicettaTradizionalePino,
  contieneErroreCarneDiCavalloPino,
  formattaRicettaTradizionalePerPrompt,
  idsRicetteGiaPropostePino,
  ricettaDedicataAlProdotto,
  ricettePerProdotto,
} from "../lib/assistente/ricettario-calabrese.ts";
import { ricettaCalabreseDiRiserva } from "../lib/assistente/suggerimenti-catalogo.ts";
import { SYSTEM_PROMPT } from "../lib/assistente/prompt.ts";

const TIPOLOGIE = new Set(["bianco", "rosato", "rosso", "dolce-passito"]);

test("il ricettario ha almeno 35 ricette complete e con id unici", () => {
  assert.ok(
    RICETTARIO_CALABRESE.length >= 35,
    `ricette: ${RICETTARIO_CALABRESE.length}`
  );
  const ids = new Set();
  for (const ricetta of RICETTARIO_CALABRESE) {
    assert.ok(ricetta.id && !ids.has(ricetta.id), `id duplicato: ${ricetta.id}`);
    ids.add(ricetta.id);
    assert.ok(ricetta.titolo.length > 5, ricetta.id);
    assert.ok(ricetta.territorio.length > 2, ricetta.id);
    assert.ok(ricetta.paroleChiaveIngrediente.length >= 3, ricetta.id);
    assert.ok(ricetta.ingredienti.length >= 5, ricetta.id);
    assert.ok(
      ricetta.preparazione.length >= 3 && ricetta.preparazione.length <= 4,
      `passaggi ${ricetta.preparazione.length} in ${ricetta.id}`
    );
    assert.ok(TIPOLOGIE.has(ricetta.tipologiaVinoConsigliata), ricetta.id);
    assert.ok(ricetta.notaSommelier.length > 40, ricetta.id);
  }
});

test("caciocavallo: ricetta di formaggio, zero carne di cavallo", () => {
  for (const prodotto of ["Caciocavallo di Ciminà", "Caciocavallo Silano DOP"]) {
    const ricetta = cercaRicettaTradizionaleCalabrese(
      `Come cucino il ${prodotto}?`,
      prodotto
    );
    assert.ok(ricetta, `nessuna ricetta per ${prodotto}`);
    const testo = [
      ricetta.titolo,
      ...ricetta.ingredienti,
      ...ricetta.preparazione,
      ricetta.notaSommelier,
    ].join(" ");
    assert.match(testo, /caciocavallo/i, prodotto);
    assert.match(testo, /formaggio|latte|filata|latticin/i, prodotto);
    assert.ok(
      !contieneErroreCarneDiCavalloPino(testo),
      `${prodotto}: la ricetta parla di carne di cavallo`
    );
    assert.ok(!/\bcavallo\b/i.test(testo), `${prodotto}: compare «cavallo»`);
  }
});

test("la regola gastronomica dice che i formaggi non sono carne", () => {
  assert.match(REGOLA_FORMAGGI_PINO, /Caciocavallo/i);
  assert.match(REGOLA_FORMAGGI_PINO, /Pecorino/i);
  assert.match(REGOLA_FORMAGGI_PINO, /Caprino/i);
  assert.match(REGOLA_FORMAGGI_PINO, /Cacioricotta/i);
  assert.match(REGOLA_FORMAGGI_PINO, /Butirro/i);
  assert.match(REGOLA_FORMAGGI_PINO, /Ricotta affumicata/i);
  assert.match(REGOLA_FORMAGGI_PINO, /FORMAGGI \(latticini\): mai carne/i);
  assert.ok(
    SYSTEM_PROMPT.includes("sono FORMAGGI (latticini): mai carne"),
    "la regola formaggi non è nel system prompt"
  );
  assert.ok(
    SYSTEM_PROMPT.includes("<ricetta_tradizionale>"),
    "il system prompt non cita la ricetta come fonte primaria"
  );
});

const PRODOTTI_PRINCIPALI = [
  ["Cipolla bianca di Castrovillari", /cipolla bianca di castrovillari/i],
  ["Aglio rosa di Nicastro", /aglio rosa/i],
  ["Melanzana violetta di Longobardi", /melanzana violetta/i],
  ["Fagiolo Poverello di Rotonda DOP", /fagiolo poverello/i],
  ["Peperoncino di Calabria IGP", /peperoncino/i],
  ["Pecorino del Pollino", /pecorino del pollino/i],
  ["'Nduja di Spilinga", /'nduja/i],
  ["Fileja di Tropea", /fileja/i],
  ["Caciocavallo di Ciminà", /caciocavallo/i],
  ["Caprini d'Aspromonte", /caprini d'aspromonte/i],
  ["Pomodorino siccagno di Zagarise", /pomodorino siccagno/i],
  ["Arancia bionda tardiva di Trebisacce", /arancia bionda/i],
  ["Olio extravergine Oliva geracese", /oliva geracese/i],
  ["Pappaluni d'Aspromonte", /pappaluni/i],
  ["Pruna di frati di Terranova", /pruna di frati/i],
  ["Soppressata di Calabria DOP", /soppressata/i],
  ["Capocollo di Calabria", /capocollo/i],
  ["Patata della Sila IGP", /patata della sila/i],
  ["Cipolla rossa di Tropea", /cipolla rossa/i],
  ["Baccalà", /baccala/i],
  ["Alici di Scilla", /alici/i],
  ["Bergamotto di Reggio Calabria", /bergamotto/i],
  ["Miele di castagno del Pollino", /miele/i],
  ["Fichi secchi di Calabria", /fichi/i],
  ["Cacioricotta del Pollino", /cacioricotta/i],
  ["Butirro calabrese", /butirro/i],
  ["Ricotta affumicata", /ricotta affumicata/i],
];

test("ogni prodotto principale trova una ricetta dedicata e un vino", () => {
  for (const [prodotto, atteso] of PRODOTTI_PRINCIPALI) {
    const ricetta = cercaRicettaTradizionaleCalabrese(
      `Dammi una ricetta tradizionale con ${prodotto}`,
      prodotto
    );
    assert.ok(ricetta, `nessuna ricetta per ${prodotto}`);
    const testo = `${ricetta.titolo} ${ricetta.paroleChiaveIngrediente.join(" ")}`;
    assert.match(testo, atteso, `${prodotto} → ${ricetta.titolo}`);
    assert.ok(
      ricettaDedicataAlProdotto(ricetta, prodotto),
      `${prodotto} non è davvero dedicata (${ricetta.id})`
    );
    assert.ok(TIPOLOGIE.has(ricetta.tipologiaVinoConsigliata));
    assert.ok(ricetta.notaSommelier.length > 40);
    assert.ok(ricettePerProdotto(prodotto).length >= 1);
  }
});

test("«un'altra ricetta» ruota su un piatto diverso, senza ripetersi", () => {
  const prima = cercaRicettaTradizionaleCalabrese(
    "Dammi una ricetta tipica calabrese"
  );
  assert.ok(prima);
  const seconda = cercaRicettaTradizionaleCalabrese(
    "Dammi un'altra ricetta tipica calabrese",
    null,
    [prima.id]
  );
  assert.ok(seconda);
  assert.notEqual(seconda.id, prima.id);

  const testo = `Ecco: **1. La Ricetta: ${prima.titolo}** con ingredienti e vino.`;
  assert.ok(idsRicetteGiaPropostePino(testo).includes(prima.id));

  // Anche a rotazione esaurita la funzione restituisce sempre una ricetta.
  const tutte = RICETTARIO_CALABRESE.map((r) => r.id);
  const ultima = cercaRicettaTradizionaleCalabrese(
    "Dammi un'altra ricetta tipica calabrese",
    null,
    tutte
  );
  assert.ok(ultima);
});

test("la ricetta passata a Pino è completa e senza carne di cavallo", () => {
  const ricetta = cercaRicettaTradizionaleCalabrese(
    "Cosa cucino con il Caciocavallo di Ciminà?",
    "Caciocavallo di Ciminà"
  );
  assert.ok(ricetta);
  const blocco = formattaRicettaTradizionalePerPrompt(ricetta);
  assert.match(blocco, /<ricetta_tradizionale>/);
  assert.match(blocco, /FONTE PRIMARIA OBBLIGATORIA/);
  assert.ok(blocco.includes(ricetta.titolo));
  assert.ok(blocco.includes(ricetta.ingredienti[0]));
  assert.match(blocco, /Ingredienti \(4 persone\)/);
  assert.match(blocco, /Vino consigliato: (bianco|rosato|rosso|dolce-passito)/);
  assert.ok(!contieneErroreCarneDiCavalloPino(blocco));

  const riserva = componiRicettaTradizionalePino(ricetta);
  assert.match(riserva, /La Ricetta/);
  assert.match(riserva, /Ingredienti/);
  assert.match(riserva, /Preparazione/);
});

test("il rilevatore dell'errore gastronomico non colpisce il caciocavallo", () => {
  assert.equal(
    contieneErroreCarneDiCavalloPino(
      "Caciocavallo alla piastra con miele e noci, formaggio filante"
    ),
    false
  );
  assert.equal(
    contieneErroreCarneDiCavalloPino("Caciocavallo Silano DOP in padella"),
    false
  );
  assert.equal(
    contieneErroreCarneDiCavalloPino("Ragù di cavallo con peperoni"),
    true
  );
  assert.equal(
    contieneErroreCarneDiCavalloPino("Spezzatino di cavallo al forno"),
    true
  );
});

test("rotazione: titolo linkato dall'auto-linker e titolo parafrasato sono riconosciuti", () => {
  // L'auto-linker inserisce i link DENTRO il titolo della ricetta: il match
  // esatto sul titolo falliva e la rotazione riproponeva lo stesso piatto.
  const prima = cercaRicettaTradizionaleCalabrese(
    "Che ricetta con il Caciocavallo di Ciminà?",
    "Caciocavallo di Ciminà"
  );
  assert.ok(prima);
  const titoloConLink = prima.titolo.replace(
    /([A-Za-zÀ-ù']{4,})/,
    (parola) => `[${parola}](/prodotto/${parola.toLowerCase()})`
  );
  const rispostaTurno1 = `**1. La Ricetta: ${titoloConLink}**\n\n- *Ingredienti:* ...`;
  const giaProposte = idsRicetteGiaPropostePino(rispostaTurno1);
  assert.ok(
    giaProposte.includes(prima.id),
    `titolo linkato non riconosciuto: ${rispostaTurno1}`
  );

  // Parafrasi del modello: poche parole del titolo, nessun link.
  assert.ok(
    idsRicetteGiaPropostePino(
      "Ecco la **pasta 'mpacchiuse al caciocavallo di Ciminà**, piatto del Pollino."
    ).includes("pasta-mpacchiuse-caciocavallo")
  );
  assert.ok(
    idsRicetteGiaPropostePino(
      "Per secondo: [Pecorino del Pollino](/prodotto/pecorino-del-pollino) al forno con miele e noci."
    ).includes("pecorino-pollino-forno-miele")
  );

  const seconda = cercaRicettaTradizionaleCalabrese(
    "Dammi un'altra ricetta",
    "Caciocavallo di Ciminà",
    giaProposte
  );
  assert.ok(seconda);
  assert.notEqual(seconda.id, prima.id);
});

test("le ricette già proposte sono escluse prima dello scoring", () => {
  const prodotto = "Caciocavallo di Ciminà";
  const usate = ricettePerProdotto(prodotto).map((ricetta) => ricetta.id);
  assert.ok(usate.length > 0);
  const successiva = cercaRicettaTradizionaleCalabrese(
    `Che ricetta con il ${prodotto}?`,
    prodotto,
    usate
  );
  assert.ok(successiva);
  assert.ok(
    !usate.includes(successiva.id),
    `ripescata una ricetta già proposta (${successiva.id}) mentre altre erano disponibili`
  );
  // Esaurite davvero tutte le ricette, si riparte senza restituire null.
  assert.ok(
    cercaRicettaTradizionaleCalabrese(
      `Che ricetta con il ${prodotto}?`,
      prodotto,
      RICETTARIO_CALABRESE.map((ricetta) => ricetta.id)
    )
  );
});

test("la ricetta di riserva usa il ricettario, non il template generico", () => {
  const pecorino = ricettaCalabreseDiRiserva("Pecorino del Pollino");
  assert.match(pecorino, /pecorino del pollino/i);
  assert.match(pecorino, /Ingredienti/);
  assert.match(pecorino, /Preparazione/);

  const caciocavallo = ricettaCalabreseDiRiserva("Caciocavallo di Ciminà");
  assert.match(caciocavallo, /caciocavallo/i);
  assert.ok(!/alla calabrese/i.test(caciocavallo.split("\n")[0]));
  assert.ok(!contieneErroreCarneDiCavalloPino(caciocavallo));
});
